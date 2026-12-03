export function initLenis() {
  if (typeof window === 'undefined') return;
  // Respect accessibility settings: no smooth-scroll hijack for reduced motion.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  import('lenis')
    .then(({ default: Lenis }) => {
      const lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        anchors: { offset: -80 },   // in-page links (/#work…) scroll smoothly, below the fixed nav
      });

      function raf(time: number) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);

      (window as any).__lenis = lenis;
    })
    .catch((err) => console.warn('[moodwalkrs] Lenis unavailable, native scroll', err));
}
