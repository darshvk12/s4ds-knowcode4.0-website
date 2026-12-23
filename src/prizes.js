// The prize split as three towers of coins. Every coin is worth the same, so the heights are the real proportions.
import { bitmap, clamp, loop, reduced } from './util.js';
import { play } from './sfx.js';
const cup = ['a.aaaaaaaaa.a', 'aabbaaaaaaaaa', 'a.abaaaaaac.a', 'a.abaaaaaac.a', '.aabaaaaaaca.', '...aaaaaac...', '....aaaac....', '.....aac.....', '......a......', '......a......', '....aaaac....', '...kkkkkkk...', '...kkkkkkk...'];
const metals = [['#f5c22e', '#fff0c4', '#a8630d'], ['#c9cde6', '#ffffff', '#6b7090'], ['#e8935a', '#ffd0ae', '#8d4a1c']];
const cups = metals.map(([a, b, c]) => bitmap(cup, { a, b, c, k: '#cb2340' }));
const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;
const rnd = (i) => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
const ranks = ['1st', '2nd', '3rd'], H = 244, FLOOR = H - 12, STEP = 4;

export function initPrizes(section, split) {
  const top = Math.max(...split), unit = [100, 250, 500, 1000, 2000, 2500, 5000, 10000, 25000].find((u) => top / u <= 50) || top / 50;
  const counts = split.map((p) => Math.round(p / unit)), list = section.querySelector('#purse'), cv = section.querySelector('#towers'), x = cv.getContext('2d');
  section.querySelector('#coin-key').textContent = `1 coin = ${rupees(unit)}`;
  const outs = split.map((p, k) => {
    const li = document.createElement('li'); li.innerHTML = '<h3></h3><p class="sr"></p><p class="sum" aria-hidden="true"></p>';
    li.children[0].textContent = `${ranks[k]} place`; li.children[1].textContent = rupees(p); li.children[2].textContent = rupees(p); list.append(li); return li.children[2];
  });
  const slot = [1, 0, 2]; // first place stands in the middle
  const shown = counts.map(() => 0), hop = counts.map(() => -9); let W, said = [];
  const size = () => { W = innerWidth < 700 ? 240 : 440; if (cv.width !== W) { cv.width = W; cv.height = H; } };

  function draw(t) {
    x.fillStyle = '#07060f'; x.clearRect(0, 0, W, H);
    // spotlights
    [0, 1, 2].forEach((k) => { const cx = W * (slot[k] * 2 + 1) / 6, sway = Math.sin(t * .7 + k * 2) * 10; x.fillStyle = ['#f5c22e1c', '#7c86f21c', '#cb234024'][k]; for (const w of [26, 38]) { x.beginPath(); x.moveTo(cx + sway - 4, 0); x.lineTo(cx + sway + 4, 0); x.lineTo(cx + w, FLOOR); x.lineTo(cx - w, FLOOR); x.fill(); } });
    // stage with chasing bulbs
    x.fillStyle = '#8d1230'; x.fillRect(0, FLOOR, W, 12); x.fillStyle = '#cb2340'; x.fillRect(0, FLOOR, W, 3);
    for (let i = 0; i * 10 < W; i++) { x.fillStyle = (i + Math.floor(t * 5)) % 3 ? '#a8630d' : '#fff0c4'; x.fillRect(i * 10 + 3, FLOOR + 6, 3, 3); }
    counts.forEach((n, k) => {
      const cx = Math.round(W * (slot[k] * 2 + 1) / 6), s = shown[k], [face, light, dark] = metals[0], age = t - hop[k];
      for (let i = 0; i < Math.min(n, Math.ceil(s) + 5); i++) {
        const wave = age < 1.4 ? Math.max(0, Math.sin((age - i * .012) * 9)) * 9 * Math.max(0, 1 - age / 1.4) * (i / n) : 0;
        const y = Math.round(FLOOR - (i + 1) * STEP - Math.max(0, i + 1 - s) * 30 - wave), l = cx - 15 + Math.round(rnd(i + k * 77) * 2 - 1);
        if (y < -6) continue;
        x.fillStyle = dark; x.fillRect(l, y + 1, 30, 4); x.fillStyle = face; x.fillRect(l + 1, y, 28, 3); x.fillStyle = light; x.fillRect(l + 3, y, 9, 1); x.fillStyle = dark; for (let r = 6; r < 28; r += 5) x.fillRect(l + r, y + 2, 1, 1);
      }
      const bob = age < 1.4 ? Math.max(0, Math.sin((age - .2) * 9)) * 12 * (1 - age / 1.4) : 0, cy = Math.round(FLOOR - n * STEP - 13 - Math.max(0, n + 2 - s) * 30 - bob);
      if (cy > -14) x.drawImage(cups[k], cx - 6, cy);
      if (s >= n + 2) for (let q = 0; q < 5; q++) { const f = (t * .8 + rnd(q + k * 9)) % 1, a = Math.floor(t * .8 + rnd(q + k * 9)) + q * 7 + k * 31, px = Math.round(cx - 26 + rnd(a) * 52), py = Math.round(cy - 6 + rnd(a + 50) * 34); if (f < .5) { const r = f < .15 || f > .35 ? 0 : 1; x.fillStyle = metals[k][1]; x.fillRect(px - r, py, 1 + r * 2, 1); x.fillRect(px, py - r, 1, 1 + r * 2); } }
      const now = rupees(s >= n ? split[k] : Math.floor(s) * unit); if (said[k] !== now) outs[k].textContent = said[k] = now;
    });
  }
  size();
  if (reduced) { counts.forEach((n, k) => { shown[k] = n + 2; }); draw(1); addEventListener('resize', () => { size(); draw(1); }); return; }
  addEventListener('resize', size);
  // Scrolling pours the coins; they never drain when you scroll back.
  loop(cv, (t, dt) => {
    const r = cv.getBoundingClientRect(), p = clamp((innerHeight * .9 - r.top) / Math.min(r.height * .95, innerHeight * .7));
    counts.forEach((n, k) => { const goal = p * (n + 2); if (goal > shown[k]) shown[k] = Math.min(goal, shown[k] + dt * Math.max(18, n * .9)); if (n + 2 - shown[k] < .01) shown[k] = n + 2; });
    draw(t);
  });
  // Anyone who flicks straight past still sees the full amounts underneath.
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && e.boundingClientRect.top < 0) { counts.forEach((n, k) => { shown[k] = n + 2; }); draw(performance.now() / 1000); } }).observe(cv);
  cv.onclick = (e) => { const r = cv.getBoundingClientRect(), c = Math.min(2, Math.floor((e.clientX - r.left) / r.width * 3)), k = slot.indexOf(c); hop[k] = performance.now() / 1000; play('coin'); };
}
