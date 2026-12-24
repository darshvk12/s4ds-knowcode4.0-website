import { bitmap, clamp, loop, progress, reduced } from './util.js';
import { play } from './sfx.js';

// The hacker: headphones, cyan hoodie, laptop bag. Two run frames and a jump.
const C = { y: '#f5c22e', h: '#2a1420', s: '#e8a878', c: '#23b8c8', d: '#157886', b: '#cb2340', p: '#2b2370', w: '#fff0c4', k: '#12060c' };
const top = ['....yyyyyy....', '...yhhhhhhy...', '..yhhhhhhhhy..', '..yyhssssssy..', '..yyhsksskss..', '...yhssssss...', '.....ssssw....', '...bccccccc...', '..bbccccccwc..', '..bbcdccccdcc.', '..bbcdccccdss.', '...bcccccc....'];
export const run = [[...top, '...pppppppp...', '..ppp...ppp...', '.ppp.....ppp..', '.ww.......www.'], [...top, '....pppppp....', '.....pppp.....', '.....pppp.....', '.....wwwww....'], [...top, '...pppppppp...', '..pppp..pppp..', '.www......www.', '..............']].map((r) => bitmap(r, C));

const skies = [[0, '#0a0a2e', '#241a5e'], [5, '#141040', '#4b2a78'], [6.6, '#5a4aa8', '#ff9a6b'], [9, '#7c86f2', '#b9c0ff'], [16, '#6b78f0', '#a8b0ff'], [18.4, '#5a3f9e', '#ff7d57'], [20, '#1c1450', '#5a2a6e'], [24, '#0a0a2e', '#241a5e']];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const css = (a) => `rgb(${a.map(Math.round)})`;
function sky(h) { h %= 24; let i = 0; while (skies[i + 1][0] < h) i++; const A = skies[i], B = skies[i + 1], k = (h - A[0]) / (B[0] - A[0]); return [mix(hex(A[1]), hex(B[1]), k), mix(hex(A[2]), hex(B[2]), k)]; }
const rnd = (i) => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };

export function initLevel(section, schedule, startsAt) {
  const dayName = (d) => startsAt ? new Date(Date.parse(startsAt.slice(0, 10)) + d * 864e5).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }) : `Day ${d + 1}`;
  const cv = section.querySelector('#level'), ctx = cv.getContext('2d'), list = section.querySelector('#stops');
  const items = schedule.map((s) => {
    const li = document.createElement('li'), H = Math.floor(s.h % 24), m = Math.round(s.h % 1 * 60);
    li.innerHTML = `<time>${dayName(Math.floor(s.h / 24))}, ${H % 12 || 12}:${String(m).padStart(2, '0')} ${H < 12 ? 'am' : 'pm'}</time><h3></h3><p></p>`;
    li.children[1].textContent = s.title; li.children[2].textContent = s.note; list.append(li); return li;
  });
  if (reduced) return;
  let W, H, S, gap, px, hits = -1, pops = items.map(() => -9), last = 0, shown = 0;
  const N = schedule.length, tail = .62;
  function size() {
    S = innerHeight < 480 ? 2 : innerWidth < 700 ? (innerHeight < 700 ? 2 : 3) : Math.max(3, Math.round(innerHeight / 210));
    W = Math.ceil(innerWidth / S); H = Math.ceil(section.querySelector('.level-stick').clientHeight / S); cv.width = W; cv.height = H;
    gap = Math.round(Math.max(118, W * .56)); px = Math.round(W * (innerHeight < 480 ? .6 : innerWidth < 700 ? .42 : .34));
    section.style.height = `${Math.round((N - 1 + .5 + tail) * gap * S * .95 + section.querySelector('.level-stick').offsetHeight)}px`;
  }
  size(); let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw || innerWidth > 900) { lw = innerWidth; size(); } });

  loop(section, (t, dt) => {
    const target = progress(section) * (N - .5 + tail) - .5; // in units of stops
    shown += (target - shown) * Math.min(1, dt * 14); if (Math.abs(target - shown) > 1.5) shown = target;
    const moving = Math.abs(target - shown) > .004, cam = shown * gap, G = H - 26, by = G - 58;
    // time of day follows the real schedule
    const i = clamp(Math.floor(shown), 0, N - 2), hour = schedule[i].h + (schedule[i + 1].h - schedule[i].h) * clamp(shown - i), hh = hour % 24;
    const [a, b] = sky(hour), bands = 9; for (let j = 0; j < bands; j++) { ctx.fillStyle = css(mix(a, b, j / (bands - 1))); ctx.fillRect(0, Math.floor(G * j / bands), W, Math.ceil(G / bands) + 1); }
    const night = clamp(hh < 12 ? (7 - hh) / 2 : (hh - 18) / 2);
    if (night) { ctx.globalAlpha = night; ctx.fillStyle = '#fff0c4'; for (let s = 0; s < 70; s++) if ((s + Math.floor(t * 1.5)) % 11) ctx.fillRect(Math.floor(((rnd(s) * W * 1.5 - cam * .04) % (W * 1.5) + W * 1.5) % (W * 1.5)), Math.floor(rnd(s + 99) * G * .75), 1, 1); ctx.globalAlpha = 1; }
    const disc = (cx, cy, r, f) => { ctx.fillStyle = f; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + r)); ctx.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); } };
    const arc = (k) => [W * (.1 + .8 * k), G * .82 - Math.sin(k * Math.PI) * G * .6];
    if (hh > 6 && hh < 19) disc(...arc((hh - 6) / 13), 11, '#ffe08a'); else { const [x, y] = arc(((hh + 5) % 24) / 11); disc(x, y, 9, '#fff0c4'); disc(x + 4, y - 3, 8, css(mix(a, b, y / G))); }
    const dark = 1 - night * .55, tint = (c) => css(hex(c).map((v, q) => v * (q === 2 ? Math.min(1, dark + .15) : dark)));
    // clouds
    for (let c = 0; c < 6; c++) { const x = Math.round(((c * 97 - cam * .18 + t * 2) % (W + 140) + W + 140) % (W + 140) - 60), y = Math.round(G * (.12 + rnd(c) * .34)); ctx.fillStyle = tint('#fff0c4'); ctx.fillRect(x, y, 34, 6); ctx.fillRect(x + 6, y - 4, 20, 5); ctx.fillRect(x + 11, y - 7, 10, 4); ctx.fillStyle = tint('#f9b8a2'); ctx.fillRect(x + 2, y + 5, 30, 2); }
    // city, lights on after dark
    for (let c = Math.floor(cam * .3 / 22) - 1; c < (cam * .3 + W) / 22 + 1; c++) { const h = 18 + Math.floor(rnd(c + 500) * 44), x = Math.round(c * 22 - cam * .3); ctx.fillStyle = css(mix(hex('#4a4fb8'), hex('#120d38'), night)); ctx.fillRect(x, G - h, 19, h); if (rnd(c) > .7) ctx.fillRect(x + 9, G - h - 7, 1, 7); for (let wy = 5; wy < h - 4; wy += 6) for (let wx = 3; wx < 16; wx += 5) { ctx.fillStyle = rnd(c * 31 + wy * 7 + wx) < night * .7 ? '#f5c22e' : '#0002'; ctx.fillRect(x + wx, G - h + wy, 2, 3); } }
    // hills
    for (let c = Math.floor(cam * .6 / 120) - 1; c < (cam * .6 + W) / 120 + 1; c++) { const x = Math.round(c * 120 - cam * .6 + 40), r = 16 + Math.floor(rnd(c + 40) * 18); for (let y = 0; y < r; y++) { ctx.fillStyle = tint(y > r - 3 ? '#8fe08a' : '#2f9e5a'); const w = Math.floor((r - y) * 1.5); ctx.fillRect(x - w, G - y - 1, w * 2, 1); } }
    // ground
    ctx.fillStyle = tint('#8d1230'); ctx.fillRect(0, G, W, H - G); ctx.fillStyle = tint('#f9b8a2'); ctx.fillRect(0, G, W, 2);
    for (let r = 0; r < 3; r++) for (let x = -((Math.round(cam) + r * 8) % 16 + 16) % 16 - 1; x < W; x += 16) { ctx.fillStyle = tint('#cb2340'); ctx.fillRect(x, G + 3 + r * 8, 15, 7); ctx.fillStyle = tint('#e8566a'); ctx.fillRect(x, G + 3 + r * 8, 15, 1); }
    // finish: flag and campus
    const fx = Math.round(px + (N - 1 + tail) * gap - cam); if (fx < W + 80) {
      const up = clamp((shown - (N - 1)) / tail); ctx.fillStyle = '#fff0c4'; ctx.fillRect(fx, G - 92, 2, 92); disc(fx + 1, G - 94, 3, '#f5c22e'); ctx.fillStyle = '#cb2340'; const fy = G - 24 - Math.round(up * 62); ctx.fillRect(fx + 2, fy, 24, 14); ctx.fillStyle = '#fff0c4'; ctx.fillRect(fx + 8, fy + 3, 2, 4); ctx.fillRect(fx + 8, fy + 7, 8, 2); ctx.fillRect(fx + 13, fy + 3, 2, 9);
      const X = fx + 44; ctx.fillStyle = tint('#f9b8a2'); ctx.fillRect(X, G - 46, 90, 46); ctx.fillRect(X + 28, G - 62, 34, 20); ctx.fillStyle = tint('#cb2340'); ctx.fillRect(X - 3, G - 48, 96, 4); ctx.fillRect(X + 25, G - 65, 40, 4); ctx.fillStyle = '#1d0712'; ctx.fillRect(X + 37, G - 20, 16, 20); ctx.fillStyle = '#f5c22e'; for (const q of [8, 22, 62, 76]) { ctx.fillRect(X + q, G - 38, 7, 9); ctx.fillRect(X + q, G - 20, 7, 9); }
    }
    // blocks and their cards
    let jump = 0; schedule.forEach((s, k) => {
      const d = (shown - k) * gap, x = Math.round(px - d), done = shown >= k - .012, r = 34;
      if (Math.abs(d) < r) jump = Math.max(jump, 1 - (d / r) ** 2);
      if (done && k > hits) { hits = k; pops[k] = t; play('bump'); } if (!done && k <= hits) hits = k - 1;
      const age = t - pops[k], bump = done && age < .22 ? Math.round(Math.sin(age / .22 * Math.PI) * 6) : 0, y = by - 16 - bump;
      ctx.fillStyle = '#1d0712'; ctx.fillRect(x - 9, y - 1, 18, 18); ctx.fillStyle = done ? '#a8630d' : '#f5c22e'; ctx.fillRect(x - 8, y, 16, 16); ctx.fillStyle = done ? '#7a4508' : '#fff0c4'; ctx.fillRect(x - 8, y, 16, 1); ctx.fillRect(x - 8, y, 1, 16);
      if (!done) { ctx.fillStyle = '#1d0712'; for (const [q, w, e, r2] of [[-5, 4, 1, 1], [-4, 3, 1, 1], [-4, 5, 1, 1], [-6, 7, 1, 2], [-5, 6, 1, 1], [-5, 9, 1, 1], [-4, 10, 1, 2], [3, 3, 1, 2], [4, 5, 1, 2], [5, 7, 1, 2], [4, 9, 1, 2], [3, 11, 1, 1], [-1, 11, 1, 1], [0, 7, 1, 3], [1, 3, 1, 3]]) ctx.fillRect(x + q, y + w, e, r2); }
      if (done && age < .5) { const cy = y - 14 - Math.sin(age / .5 * Math.PI) * 24, w = Math.abs(Math.cos(age * 20)) * 5 + 1; ctx.fillStyle = '#f5c22e'; ctx.fillRect(Math.round(x - w), Math.round(cy), Math.round(w * 2), 11); }
      const li = items[k], lh = li._h ||= li.offsetHeight, lw2 = li._w ||= li.offsetWidth, vis = x * S > -lw2 && x * S < innerWidth + lw2;
      li.style.visibility = vis ? 'visible' : 'hidden'; li.style.transform = `translate(${Math.round(x * S - lw2 / 2)}px,${Math.round((by - 24) * S - lh)}px)`; li.classList.toggle('hit', done);
    });
    // runner
    const f = jump > .02 ? 2 : moving ? Math.floor(cam / 7) & 1 : 1, y = Math.round(G - 16 - jump * 42), fl = target < shown - .004;
    ctx.save(); ctx.translate(px, y); if (fl) ctx.scale(-1, 1); ctx.drawImage(run[f], -7, 0); ctx.restore();
  });
  addEventListener('resize', () => items.forEach((l) => { l._h = l._w = 0; })); document.fonts.ready.then(() => items.forEach((l) => { l._h = l._w = 0; }));
}
