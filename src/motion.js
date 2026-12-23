// Scroll effects and transitions. Styles are in motion.css.
// Nothing here runs when the visitor's system asks for reduced motion.
import { clamp, reduced } from './util.js';
const $$ = (s) => [...document.querySelectorAll(s)];
const rnd = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// What enters how, once, when it scrolls into view. The names are keyframes in motion.css.
const entrances = [
  ['wipe', 'main .wrap h2, .continue h2'],
  ['rise', '.lead, .tracks-head p, .play-copy > p, .keys div, .faq-grid > div:first-child p, .screens li > :not(.crt), .combo, #shuffle, .enter .btn, .pitch, #coin-key, .way, #directions, .place, .continue .btn'],
  ['power', '.wrap .crt'],
  ['row', '.track-list li, #routes li, #board tr, #faqs details'],
  ['load', '.slots li'],
  ['deal', '.photo, .level-head, .map'],
  ['step', '.steps li'],
  ['pop', '.logos li, .count, .total'],
];

// Animations for content that changes in place.
const swaps = {
  wipe: [[{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 380, easing: 'steps(10)' }],
  rise: [[{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }],
  tick: [[{ transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1)' }],
};
export function swap(el, kind) { if (!reduced) el.animate(...swaps[kind]); }

function countUp(td, delay) {
  const end = td.textContent, n = +end.replace(/\D/g, ''); if (!n) return;
  td.style.width = `${td.offsetWidth}px`; // hold the column still while the digits change
  const t0 = performance.now() + delay, put = (k) => { td.textContent = `₹${(Math.round(n * k / 500) * 500).toLocaleString('en-IN')}`; };
  put(0);
  (function f(now) { const k = clamp((now - t0) / 900); if (k < 1) { put(1 - (1 - k) ** 3); requestAnimationFrame(f); } else { td.textContent = end; td.style.width = ''; } })(performance.now());
}

function initEntrances() {
  const io = new IntersectionObserver((es) => {
    es.filter((e) => e.isIntersecting).forEach(({ target: el }, i) => {
      io.unobserve(el); const delay = Math.min(i, 8) * 70;
      el.style.setProperty('--d', `${delay}ms`); el.classList.add('in');
      if (el.matches('#board tr')) countUp(el.lastElementChild, delay);
      // Drop the hooks afterwards so no transform or clip is left behind.
      Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => { el.removeAttribute('data-in'); el.classList.remove('in'); el.style.removeProperty('--d'); });
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  entrances.forEach(([kind, sel]) => $$(sel).forEach((el) => { el.dataset.in = kind; io.observe(el); }));
}

const layer = (cls, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); return e; };

/** Each section's colour builds up in blocks over the end of the section before it. */
function initEdges() {
  const ROWS = 4;
  const edges = $$('main > section:not(.stage)').map((section, i) => {
    const cv = layer('edge', 'canvas'); section.prepend(cv);
    // The schedule draws its own sky, so match its opening colour.
    return { section, cv, ctx: cv.getContext('2d'), seed: i * 1000, color: section.id === 'schedule' ? '#757ff1' : getComputedStyle(section).backgroundColor, was: -1 };
  });
  const size = () => { const cell = innerWidth < 700 ? 16 : 24, cols = Math.ceil(innerWidth / cell); edges.forEach((e) => { e.cv.width = cols; e.cv.height = ROWS; e.cv.style.height = `${ROWS * cell}px`; e.was = -1; }); };
  size(); addEventListener('resize', size);
  return () => edges.forEach((e) => {
    const p = Math.round(clamp((innerHeight - e.section.getBoundingClientRect().top) / (innerHeight * .6)) * 60) / 60;
    if (p === e.was) return; e.was = p;
    e.ctx.clearRect(0, 0, e.cv.width, ROWS); e.ctx.fillStyle = e.color;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < e.cv.width; c++) if (p > r * .3 + rnd(e.seed + r * 200 + c) * .55) e.ctx.fillRect(c, ROWS - 1 - r, 1, 1);
  });
}

/** Two depths of pixel stars behind the dark sections. */
function initStars() {
  const tile = (n, seed, size, color) => { const c = document.createElement('canvas'); c.width = c.height = 400; const x = c.getContext('2d'); x.fillStyle = color; for (let i = 0; i < n; i++) x.fillRect(Math.floor(rnd(seed + i) * 98) * 4, Math.floor(rnd(seed + i + 500) * 98) * 4, size, size); return `url(${c.toDataURL()})`; };
  const far = tile(16, 1, 4, '#7c86f270'), near = tile(5, 900, 8, '#fff0c466');
  const skies = $$('.choose, .play, .sponsors, .prizes').map((section) => {
    const box = layer('stars'), a = document.createElement('i'), b = document.createElement('i');
    a.style.backgroundImage = far; b.style.backgroundImage = near; box.append(a, b); section.prepend(box); return { section, a, b };
  });
  return () => skies.forEach(({ section, a, b }) => {
    const r = section.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const k = clamp((innerHeight - r.top) / (innerHeight + r.height)); // 0 entering, 1 gone
    a.style.transform = `translate3d(0,${-k * 90}px,0)`; b.style.transform = `translate3d(0,${-k * 260}px,0)`;
  });
}

/** The rules card tips up to face you as it arrives. */
function initCard() {
  const card = document.querySelector('.card'), box = card.parentElement;
  return () => { const k = 1 - clamp((innerHeight - box.getBoundingClientRect().top) / (innerHeight * .7)); card.style.transform = k ? `perspective(1400px) rotateX(${(k * 24).toFixed(2)}deg) scale(${(1 - k * .08).toFixed(3)})` : ''; };
}

/** Power meter along the bottom of the header, filled in whole segments. */
function initMeter() {
  const m = layer('meter'); document.querySelector('.bar').append(m);
  return () => { const p = clamp(scrollY / (document.documentElement.scrollHeight - innerHeight)); m.style.width = `${Math.round(p * innerWidth / 12) * 12}px`; };
}

export function initMotion() {
  if (reduced) return;
  initEntrances();
  const updates = [initEdges(), initStars(), initCard(), initMeter()];
  let queued = false;
  const update = () => { queued = false; updates.forEach((f) => f()); };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);
  new ResizeObserver(queue).observe(document.body); // e.g. an FAQ answer opening
  update();
}
