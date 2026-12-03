export function initCursor() {
  if (typeof window === 'undefined') return;
  // Only on real mouse devices — never on phones, tablets or touch laptops.
  const fine = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)');
  if (!fine.matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cursor = document.getElementById('cursor');
  const dot = document.getElementById('cursorDot');
  if (!cursor || !dot) return;

  document.documentElement.classList.add('has-cursor');

  let mx = -100, my = -100, cx = -100, cy = -100;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
  }, { passive: true });

  function loop() {
    cx += (mx - cx) * 0.15;
    cy += (my - cy) * 0.15;
    cursor!.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  }
  loop();

  // Event delegation: also works for elements added later (drawer, vault…)
  const SEL = 'a, button, .work-card, .role, .cap, input, select, textarea, video';
  document.addEventListener('mouseover', (e) => {
    if ((e.target as Element)?.closest?.(SEL)) cursor.classList.add('hover');
  });
  document.addEventListener('mouseout', (e) => {
    if ((e.target as Element)?.closest?.(SEL)) cursor.classList.remove('hover');
  });
}
