// Seven tiny looping pixel scenes, one per track. Each draws 160x120.
const R = (c, f, x, y, w, h) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const rnd = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const col = ['#f5c22e', '#cb2340', '#5de6f0', '#e85cd8', '#6fe07a', '#ff8a3c'];

function cloud(c, t) { // a crane stacks containers on a cloud
  R(c, '#7c86f2', 0, 0, 160, 120);
  for (let i = 0; i < 4; i++) { const x = ((i * 53 + t * 5) % 200) - 30; R(c, '#a9b0ff', x, 14 + i * 11, 26, 5); R(c, '#a9b0ff', x + 5, 10 + i * 11, 14, 5); }
  const k = Math.floor(t / 1.1) % 13, f = Math.min(1, (t / 1.1 % 1) * 1.5);
  const at = (n) => [34 + (n % 4) * 24, 85 - Math.floor(n / 4) * 13];
  R(c, '#fff0c4', 18, 98, 124, 22); R(c, '#fff0c4', 28, 93, 100, 8); R(c, '#f9b8a2', 18, 113, 124, 7);
  const box = (x, y, n) => { R(c, '#1d0712', x - 1, y - 1, 24, 13); R(c, col[n % 5], x, y, 22, 11); for (let j = 3; j < 20; j += 4) R(c, '#0003', x + j, y + 1, 1, 9); };
  for (let n = 0; n < Math.min(k, 12); n++) box(...at(n), n);
  if (k < 12) { const [x, y] = at(k), yy = 8 + (y - 8) * f; R(c, '#1d0712', x + 10, 0, 2, yy); box(x, yy, k); }
}
function ai(c, t) { // a snake that plans its own route
  R(c, '#0c1f1a', 0, 0, 160, 120);
  for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) if ((x + y) % 2) R(c, '#112a22', x * 10, y * 10, 10, 10);
  const loopLen = 52, path = (i) => { i = ((i % loopLen) + loopLen) % loopLen; if (i < 15) return [i + .0, 1]; if (i < 24) return [15, i - 14]; if (i < 39) return [39 - i, 10]; if (i < 43) return [0, 49 - i]; if (i < 44) return [0, 6]; return [0, 50 - i < 1 ? 1 : 50 - i]; };
  const s = Math.floor(t * 9), food = Math.ceil((s + 1) / 13) * 13, [fx, fy] = path(food);
  for (let i = s + 1; i < food; i++) { const [x, y] = path(i); R(c, '#5de6f0', x * 10 + 4, y * 10 + 4, 2, 2); }
  R(c, '#cb2340', fx * 10 + 2, fy * 10 + 3, 6, 6); R(c, '#6fe07a', fx * 10 + 5, fy * 10 + 1, 2, 2);
  for (let i = 0; i < 11; i++) { const [x, y] = path(s - i); R(c, i ? (i % 2 ? '#6fe07a' : '#4fbf60') : '#f5c22e', x * 10 + 1, y * 10 + 1, 8, 8); }
  const [hx, hy] = path(s); R(c, '#1d0712', hx * 10 + 3, hy * 10 + 3, 2, 2); R(c, '#1d0712', hx * 10 + 6, hy * 10 + 3, 2, 2);
  R(c, '#fff0c4', 62, 40, 36, 30); R(c, '#0c1f1a', 66, 44, 28, 18); R(c, '#5de6f0', 70, 49, 5, Math.floor(t * 2) % 6 ? 6 : 1); R(c, '#5de6f0', 85, 49, 5, Math.floor(t * 2) % 6 ? 6 : 1); R(c, '#fff0c4', 78, 34, 4, 6); R(c, '#cb2340', 77, 31, 6, 4);
}
function data(c, t) { // bars that sort themselves
  R(c, '#17123f', 0, 0, 160, 120);
  const n = 14, a = Array.from({ length: n }, (_, i) => 8 + ((i * 5) % n) * 6), steps = Math.floor((t * 14) % 125); let k = 0, hot = -1;
  outer: for (let i = 0; i < n; i++) for (let j = 0; j < n - 1 - i; j++) { if (k++ >= steps) { hot = j; break outer; } if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]]; }
  for (let y = 20; y < 110; y += 15) R(c, '#241c5c', 8, y, 144, 1);
  a.forEach((h, i) => { R(c, i === hot || i === hot + 1 ? '#fff0c4' : col[Math.min(5, Math.floor(h / 16))], 11 + i * 10, 108 - h, 8, h); });
  R(c, '#fff0c4', 8, 108, 144, 2);
}
function chain(c, t) { // breakout, but the bricks are linked blocks
  R(c, '#050a1e', 0, 0, 160, 120);
  const cs = ['#cb2340', '#ff8a3c', '#f5c22e', '#6fe07a', '#5de6f0'], lap = t % 14;
  for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) { if (rnd(y * 8 + x) * 14 < lap - 1) continue; R(c, cs[y], 5 + x * 19, 12 + y * 9, 17, 7); R(c, '#fff6', 5 + x * 19, 12 + y * 9, 17, 2); if (x < 7) R(c, '#8890b0', 22 + x * 19, 15 + y * 9, 2, 2); }
  const tri = (v, p) => { v = ((v % (2 * p)) + 2 * p) % (2 * p); return v < p ? v : 2 * p - v; };
  const bx = 4 + tri(t * 61, 150), by = 56 + tri(t * 74, 50); R(c, '#fff', bx, by, 4, 4);
  R(c, '#5de6f0', Math.max(2, Math.min(126, bx - 14)), 110, 32, 4); R(c, '#cb2340', Math.max(2, Math.min(126, bx - 14)), 110, 5, 4);
}
function xr(c, t) { // driving into a wireframe
  R(c, '#160a34', 0, 0, 160, 62); for (let i = 0; i < 26; i++) R(c, '#fff0c4', rnd(i) * 160, rnd(i + 50) * 46, 1, 1);
  const w = [10, 18, 23, 26, 28, 29, 30, 30]; w.forEach((r, i) => { R(c, i < 3 ? '#f5c22e' : i < 5 ? '#ff8a3c' : '#e85cd8', 80 - r, 24 + i * 5, r * 2, i > 3 ? 3 : 5); });
  R(c, '#0d0524', 0, 62, 160, 58); c.fillStyle = '#e85cd8';
  for (let i = 0; i < 9; i++) { const z = ((i + 1 - (t * 1.4 % 1)) / 9), y = 62 + 58 * (.1 / (z + .06)); if (y < 120) c.fillRect(0, Math.round(y), 160, 1); }
  for (let i = -9; i <= 9; i++) for (let y = 0; y < 58; y += 1) c.fillRect(Math.round(80 + i * (5 + y * .62)), 62 + y, 1, 1);
  const x = 80 + Math.sin(t * 1.3) * 18; R(c, '#000', x - 21, 82, 42, 24); R(c, '#fff0c4', x - 19, 84, 38, 20); R(c, '#17123f', x - 16, 87, 32, 12); R(c, '#5de6f0', x - 13 + (t * 12 % 20), 89, 5, 8); R(c, '#17123f', x - 4, 100, 8, 5);
}
function web(c, t) { // a page assembling itself
  R(c, '#2d6fd6', 0, 0, 160, 120); for (let i = 0; i < 160; i += 8) for (let j = i / 8 % 2 * 4; j < 120; j += 8) R(c, '#2866c8', i, j, 4, 4);
  R(c, '#1d0712', 17, 12, 126, 96); R(c, '#fff0c4', 19, 14, 122, 92); R(c, '#cb2340', 19, 14, 122, 11); R(c, '#f5c22e', 23, 17, 5, 5); R(c, '#6fe07a', 31, 17, 5, 5); R(c, '#fff0c4', 42, 17, 92, 5);
  const parts = [[25, 30, 40, 6, '#1d0712'], [25, 40, 58, 26, '#e85cd8'], [89, 40, 46, 5, '#8d7f6a'], [89, 48, 40, 5, '#8d7f6a'], [89, 57, 26, 9, '#f5c22e'], [25, 72, 33, 28, '#5de6f0'], [63, 72, 34, 28, '#6fe07a'], [102, 72, 33, 28, '#ff8a3c']], n = (t * 2.2) % 12;
  parts.forEach(([x, y, w, h, f], i) => { if (n > i) { const p = Math.min(1, (n - i) * 2); R(c, f, x, y - (1 - p) * 60, w, h); } });
  const i = Math.min(7, Math.floor(n)), p = parts[i], px = p[0] + p[2] - 4, py = p[1] + p[3] - 4; R(c, '#000', px, py, 3, 11); R(c, '#000', px + 3, py + 3, 3, 7); R(c, '#000', px + 6, py + 6, 3, 3); R(c, '#fff', px + 1, py + 2, 2, 7); R(c, '#fff', px + 3, py + 5, 2, 3);
}
function sec(c, t) { // missile command over a server rack
  R(c, '#0a0418', 0, 0, 160, 120); for (let i = 0; i < 30; i++) R(c, '#5a4a8a', rnd(i + 9) * 160, rnd(i + 80) * 90, 1, 1);
  R(c, '#cb2340', 0, 108, 160, 12);
  for (let i = 0; i < 5; i++) { R(c, '#5de6f0', 14 + i * 29, 94, 16, 14); R(c, '#17123f', 16 + i * 29, 97, 12, 2); R(c, '#17123f', 16 + i * 29, 102, 12, 2); R(c, Math.floor(t * 4 + i) % 3 ? '#6fe07a' : '#f5c22e', 27 + i * 29, 97, 1, 2); }
  for (let i = 0; i < 4; i++) {
    const T = t / 2.4 + i * .25, n = Math.floor(T) * 4 + i, p = T % 1, x0 = rnd(n) * 160, x1 = 20 + rnd(n + 7) * 120, hit = .62;
    const q = Math.min(p, hit), X = (k) => x0 + (x1 - x0) * k, Y = (k) => k * 96;
    if (p < hit + .05) { for (let k = 0; k < q; k += .012) R(c, '#cb2340', X(k), Y(k), 1, 1); R(c, '#fff0c4', X(q) - 1, Y(q) - 1, 3, 3); const g = Math.max(0, (p - .3) / .32); for (let k = 0; k < Math.min(1, g); k += .03) R(c, '#5de6f0', 80 + (X(hit) - 80) * k, 100 + (Y(hit) - 100) * k, 1, 1); }
    else { const r = Math.sin((p - hit) / (1 - hit) * Math.PI) * 14; for (let y = -r; y < r; y += 2) { const w = Math.sqrt(r * r - y * y); R(c, Math.floor(t * 16) % 2 ? '#f5c22e' : '#fff0c4', X(hit) - w, Y(hit) + y, w * 2, 2); } }
  }
}
export const scenes = { cloud, ai, data, chain, xr, web, sec };
const buf = document.createElement('canvas'); buf.width = 160; buf.height = 120; const bc = buf.getContext('2d');
/** Draw one scene, or two side by side, onto a 320x240 context. */
export function drawPair(ctx, ids, t) {
  ctx.imageSmoothingEnabled = false;
  ids.forEach((id, i) => { scenes[id](bc, t + 3); ids.length === 1 ? ctx.drawImage(buf, 0, 0, 320, 240) : ctx.drawImage(buf, 40, 0, 80, 120, i * 160, 0, 160, 240); });
  if (ids.length === 2) { ctx.fillStyle = '#fff0c4'; for (let y = -8; y < 240; y += 16) ctx.fillRect(158, y + (t * 16 % 16), 4, 9); }
}
