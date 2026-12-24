export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
/** Taller than wide: the intro stacks the cabinet over the text instead of beside it. Matches the same query in style.css. */
export const portrait = matchMedia('(max-aspect-ratio: 1/1)');
export const touch = matchMedia('(hover: none)').matches;
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Runs fn(seconds, dt) every frame, only while el is on screen and the tab is visible. */
export function loop(el, fn) {
  let seen = false, id = 0, last = 0;
  const tick = (ms) => { id = requestAnimationFrame(tick); const dt = Math.min(.05, (ms - (last || ms)) / 1000); last = ms; fn(ms / 1000, dt); };
  const sync = () => { const go = seen && !document.hidden; if (go && !id) { last = 0; id = requestAnimationFrame(tick); } if (!go && id) { cancelAnimationFrame(id); id = 0; } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { rootMargin: '-1px' }).observe(el);
  document.addEventListener('visibilitychange', sync);
}
export function bitmap(rows, colors) {
  const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
  const x = c.getContext('2d');
  rows.forEach((r, j) => [...r].forEach((k, i) => { if (colors[k]) { x.fillStyle = colors[k]; x.fillRect(i, j, 1, 1); } }));
  return c;
}
/** Progress 0..1 through a tall section that holds a sticky child. */
export const travelOf = (section) => section.offsetHeight - section.querySelector('.stick, .level-stick').offsetHeight;
export function progress(section) { return clamp(-section.getBoundingClientRect().top / travelOf(section)); }
