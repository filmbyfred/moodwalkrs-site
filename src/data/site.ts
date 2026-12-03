// ===== SITE-WIDE CONFIG =====
// Nav, socials, brand, contact — edit here once, used everywhere.
// RULE: never put "#" as a link. If a URL isn't known yet, leave the entry out.

export const site = {
  brand: "MOODWALKRS",
  tagline: "AI Creative Studio. Quality driven.",
  url: "https://www.moodwalkrs.com",
  email: "hello@moodwalkrs.com",
  location: "Paris — Worldwide",

  nav: [
    { label: "Work",     href: "/#work" },
    { label: "Vision",   href: "/#vision" },
    { label: "Services", href: "/#services" },
    { label: "Moodfilm", href: "/moodfilm/" },
    { label: "Crew",     href: "/#crew" },
    { label: "Clients",  href: "/clients/" },
    { label: "Contact",  href: "/#contact" },
  ],

  cta: { label: "Team up →", href: "/#brief" },

  // Add LinkedIn / Vimeo / Behance here once the real URLs exist.
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/moodwalkrs" },
  ],

  footer: {
    sections: [
      {
        title: "Studio",
        links: [
          { label: "Work",     href: "/#work" },
          { label: "Vision",   href: "/#vision" },
          { label: "Services", href: "/#services" },
          { label: "Moodfilm", href: "/moodfilm/" },
          { label: "Crew",     href: "/#crew" },
        ]
      },
      {
        title: "Socials",
        links: [
          { label: "Instagram", href: "https://www.instagram.com/moodwalkrs" },
        ]
      },
      {
        title: "Contact",
        links: [
          { label: "hello@moodwalkrs.com", href: "mailto:hello@moodwalkrs.com" },
          { label: "Book a call", href: "mailto:hello@moodwalkrs.com?subject=Booking%20a%20call" },
          { label: "Send a brief", href: "/#brief" },
        ]
      }
    ]
  },

  // ===== MENTIONS LÉGALES (loi LCEN, art. 6 III) =====
  // Fill these in — empty fields are simply not displayed on /legal/.
  legal: {
    companyName: "",        // ex. "MOODWALKRS SAS"
    legalForm: "",          // ex. "SAS au capital de 1 000 €"
    rcs: "",                // ex. "RCS Paris 123 456 789"
    vat: "",                // ex. "FR12 123456789"
    address: "",            // ex. "12 rue Exemple, 75011 Paris, France"
    publisher: "",          // Directeur de la publication (nom, prénom)
    phone: "",              // optionnel
  },
};
