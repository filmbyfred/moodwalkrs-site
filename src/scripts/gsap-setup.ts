// GSAP scroll animations.
// Content is NEVER hidden unless GSAP has actually loaded: CSS only hides
// `.reveal` elements briefly and a fail-safe animation shows them after 2.5 s.
// When GSAP is ready we add `html.gsap-ready`, which hands control to GSAP.

export function initGSAP() {
  if (typeof window === 'undefined') return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  const showAll = () => root.classList.add('no-anim');

  if (reduceMotion) { showAll(); return; }

  Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
    .then(([{ gsap }, { ScrollTrigger }]) => {
      gsap.registerPlugin(ScrollTrigger);

      // Lenis ↔ ScrollTrigger sync (if Lenis is running)
      const lenis = (window as any).__lenis;
      if (lenis?.on) lenis.on('scroll', ScrollTrigger.update);

      // Set the hidden start state from JS, then mark ready (kills the CSS fail-safe).
      const reveals = document.querySelectorAll('.reveal');
      const staggerItems = document.querySelectorAll('.reveal-stagger > *');
      if (reveals.length) gsap.set(reveals, { opacity: 0, y: 40 });
      if (staggerItems.length) gsap.set(staggerItems, { opacity: 0, y: 30 });
      root.classList.add('gsap-ready');

      // ===== Basic .reveal ─ fade + slide up =====
      document.querySelectorAll('.reveal').forEach((el) => {
        gsap.to(el, {
          y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none none' }
        });
      });

      // ===== Stagger containers =====
      document.querySelectorAll('.reveal-stagger').forEach((container) => {
        const items = container.querySelectorAll(':scope > *');
        gsap.to(items, {
          y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.06,
          scrollTrigger: { trigger: container, start: 'top 85%', toggleActions: 'play none none none' }
        });
      });

      // ===== Work cards — subtle scale + opacity =====
      document.querySelectorAll('.work-card').forEach((el) => {
        gsap.fromTo(el,
          { opacity: 0, y: 50, scale: 0.98 },
          {
            opacity: 1, y: 0, scale: 1, duration: 1, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' }
          }
        );
      });

      // ===== Parallax on work card media =====
      document.querySelectorAll('.work-card__media').forEach((el) => {
        gsap.to(el, {
          yPercent: -8, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      });

      // ===== Manifesto word-by-word =====
      const mt = document.getElementById('manifestoText');
      if (mt) {
        const words = mt.querySelectorAll('.word');
        ScrollTrigger.create({
          trigger: mt, start: 'top 80%', end: 'bottom 40%', scrub: true,
          onUpdate: (self) => {
            const count = Math.floor(self.progress * words.length);
            words.forEach((w, i) => w.classList.toggle('in', i <= count));
          }
        });
      }

      // ===== Refresh once media has laid out =====
      window.addEventListener('load', () => ScrollTrigger.refresh());
      setTimeout(() => ScrollTrigger.refresh(), 1500);
      document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
        img.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
      });
    })
    .catch((err) => {
      console.warn('[moodwalkrs] GSAP unavailable, showing content statically', err);
      showAll();
    });
}
