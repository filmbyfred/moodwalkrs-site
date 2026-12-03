// =====================================================================
// Moodwalkrs — client vault authentication (Netlify Edge Function, Deno)
// ---------------------------------------------------------------------
// Guards  /clients, /clients/*  (vault page)  and  /vault/*  (private films).
// • Password is read from the Netlify environment variable CLIENTS_PASSWORD
//   (Site configuration → Environment variables). It is never in the repo.
// • If CLIENTS_PASSWORD is not set, the vault is CLOSED to everyone (fail-closed).
// • Successful login → HttpOnly + Secure + SameSite=Lax cookie, 30 days.
//   The cookie holds an HMAC derived from the password, so changing the
//   password instantly logs everybody out.
// =====================================================================

const COOKIE = "mw_vault";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const enc = new TextEncoder();

declare const Netlify: { env: { get(name: string): string | undefined } };

function b64url(buf: ArrayBuffer): string {
  let s = "";
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(secret: string, msg: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
}

/** Constant-time string comparison (compares HMACs so lengths are fixed). */
async function safeEqual(a: string, b: string, secret: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([hmac(secret, "cmp:" + a), hmac(secret, "cmp:" + b)]);
  let diff = ha.length ^ hb.length;
  for (let i = 0; i < Math.min(ha.length, hb.length); i++) diff |= ha.charCodeAt(i) ^ hb.charCodeAt(i);
  return diff === 0;
}

function getCookie(req: Request, name: string): string | null {
  const raw = req.headers.get("cookie") || "";
  for (const part of raw.split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i) === name) return part.slice(i + 1);
  }
  return null;
}

const NO_STORE = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

function redirect(location: string, extra: Record<string, string> = {}): Response {
  return new Response(null, { status: 303, headers: { Location: location, ...NO_STORE, ...extra } });
}

export default async (req: Request, context: { next: () => Promise<Response> }) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const secret = Netlify.env.get("CLIENTS_PASSWORD") || "";
  const sessionToken = secret ? await hmac(secret, "moodwalkrs-vault-session-v1") : "";

  // ---- Login (POST /clients/login) ----
  if (path === "/clients/login") {
    if (req.method !== "POST") return redirect("/clients/");
    // Same-origin check (CSRF hardening)
    const origin = req.headers.get("origin");
    if (origin && origin !== url.origin) return new Response("Forbidden", { status: 403, headers: NO_STORE });

    let key = "";
    try {
      const form = await req.formData();
      key = String(form.get("key") ?? "").slice(0, 200);
    } catch { /* malformed body → treated as wrong key */ }

    if (secret && key && (await safeEqual(key, secret, secret))) {
      return redirect("/clients/", {
        "Set-Cookie": `${COOKIE}=${sessionToken}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
      });
    }
    // Slow down brute-force attempts
    await new Promise((r) => setTimeout(r, 1200));
    return redirect("/clients/?e=1");
  }

  // ---- Logout ----
  if (path === "/clients/logout") {
    return redirect("/clients/", {
      "Set-Cookie": `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`,
    });
  }

  // ---- Everything else under /clients and /vault ----
  const cookie = getCookie(req, COOKIE);
  const authed = !!secret && !!cookie && (await safeEqual(cookie, sessionToken, secret));

  if (authed) {
    const res = await context.next();
    const out = new Response(res.body, res);
    out.headers.set("Cache-Control", "private, no-store");
    out.headers.set("X-Robots-Tag", "noindex, nofollow");
    return out;
  }

  // Not authenticated
  if (path.startsWith("/vault")) {
    return new Response("Unauthorized", { status: 401, headers: NO_STORE });
  }
  // /clients → show the login screen (URL stays /clients/)
  return new URL("/clients-login/", url);
};

export const config = {
  path: ["/clients", "/clients/*", "/vault/*"],
};
