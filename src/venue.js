// The venue as an overworld map: pick where you are coming from and the way to campus plays out.
import { loop, reduced } from './util.js';
import { play } from './sfx.js';
import { run } from './level.js';
const W = 320, H = 220, DOOR = [222, 126], IN = [[222, 150], DOOR];
// Not to scale. `rail` is how many of the first path points are travelled by train.
const spots = {
  chunabhatti: { at: [262, 36], path: [[262, 36], [262, 150], ...IN], by: 'walk' },
  sion: { at: [76, 128], path: [[76, 128], [120, 128], [120, 150], ...IN], by: 'walk' },
  dadar: { at: [76, 192], path: [[76, 192], [76, 128], [120, 128], [120, 150], ...IN], by: 'walk', rail: 1 },
  airport: { at: [30, 44], path: [[30, 44], [30, 84], [150, 84], [150, 150], ...IN], by: 'car' },
  road: { at: [296, 192], path: [[296, 192], [296, 150], ...IN], by: 'car' },
};
const rnd = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
const lengths = (p) => p.slice(1).map((b, i) => Math.abs(b[0] - p[i][0]) + Math.abs(b[1] - p[i][1]));
function along(p, d) { const L = lengths(p); let i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const k = Math.min(1, d / L[i]), a = p[i], b = p[i + 1]; return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, leg: i, dx: Math.sign(b[0] - a[0]), dy: Math.sign(b[1] - a[1]) }; }

export function initVenue(section, { routes, address, destination }) {
  const $ = (s) => section.querySelector(s), cv = $('#map'), c = cv.getContext('2d'), list = $('#routes'), labels = $('#map-labels');
  const R = (f, x, y, w, h) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  let pick = routes[0].id, dist = 0, arrived = -9, begun = false;

  // Scenery that never changes is drawn once.
  const land = document.createElement('canvas'); land.width = W; land.height = H;
  { const g = land.getContext('2d'), B = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
    for (let y = 0; y < H; y += 10) for (let x = 0; x < W; x += 10) B((x + y) / 10 % 2 ? '#5fc06a' : '#68c972', x, y, 10, 10);
    for (let i = 0; i < 70; i++) { const x = Math.floor(rnd(i) * W), y = Math.floor(rnd(i + 200) * H); B('#8fe08a', x, y, 1, 2); B('#8fe08a', x + 2, y + 1, 1, 1); }
    // highway
    B('#1d0712', 285, 0, 22, H); B('#4a4460', 286, 0, 20, H); for (let y = 2; y < H; y += 12) B('#fff0c4', 295, y, 2, 6);
    // railways: Central on the left, Harbour across the top
    const sleepers = (x, y, w, h) => { B('#7a4508', x, y, w, h); };
    for (let y = 0; y < H; y += 5) sleepers(70, y, 12, 2); B('#e0e3f5', 72, 0, 1, H); B('#e0e3f5', 79, 0, 1, H);
    for (let x = 176; x < W; x += 5) sleepers(x, 30, 2, 12); for (let y = 0; y < 34; y += 5) sleepers(170, y, 12, 2); B('#e0e3f5', 172, 0, 1, 40); B('#e0e3f5', 179, 0, 1, 33); B('#e0e3f5', 172, 39, W, 1); B('#e0e3f5', 179, 32, W, 1);
    // paths
    const road = (p, w, f) => p.slice(1).forEach((b, i) => { const a = p[i]; B(f, Math.min(a[0], b[0]) - w, Math.min(a[1], b[1]) - w, Math.abs(a[0] - b[0]) + w * 2, Math.abs(a[1] - b[1]) + w * 2); });
    const all = Object.values(spots).map((s) => s.path.slice(s.rail || 0)); all.forEach((p) => road(p, 6, '#1d0712')); all.forEach((p) => road(p, 5, '#fff0c4'));
    B('#1d0712', 190, 122, 64, 1);
  }
  const tree = (x, y, t, i) => { const s = Math.sin(t * 1.6 + i) > .4 ? 1 : 0; R('#1d071240', x - 6, y + 1, 13, 3); R('#7a4508', x - 1, y - 4, 3, 6); R('#1d0712', x - 6 + s, y - 15, 13, 12); R('#1f7a45', x - 5 + s, y - 14, 11, 10); R('#2f9e5a', x - 5 + s, y - 14, 9, 7); R('#8fe08a', x - 3 + s, y - 13, 3, 2); };
  const trees = [[12, 112], [30, 126], [14, 150], [40, 166], [18, 200], [44, 208], [100, 26], [122, 44], [146, 30], [106, 62], [58, 20], [54, 64], [174, 72], [176, 112], [98, 100], [122, 108], [244, 66], [214, 60], [272, 92], [274, 122], [104, 176], [126, 208], [250, 208], [266, 178], [312, 70], [313, 120], [312, 168]];
  const train = (x, y, up) => { const w = up ? 12 : 30, h = up ? 30 : 12; R('#1d0712', x - w / 2 - 1, y - h / 2 - 1, w + 2, h + 2); R('#7c86f2', x - w / 2, y - h / 2, w, h); R('#fff0c4', x - w / 2, y - h / 2, up ? 3 : w, up ? h : 3); for (let i = 3; i < 28; i += 6) up ? R('#17123f', x, y - 15 + i, 3, 4) : R('#17123f', x - 15 + i, y, 4, 3); };
  const car = (x, y, up, roof = '#f5c22e') => { const w = up ? 9 : 15, h = up ? 15 : 9; R('#1d071250', x - w / 2 + 1, y - h / 2 + 2, w, h); R('#1d0712', x - w / 2, y - h / 2, w, h); R(roof, x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2); up ? (R('#17123f', x - 3, y - 4, 6, 2), R('#17123f', x - 3, y + 3, 6, 2)) : (R('#17123f', x - 5, y - 3, 2, 6), R('#17123f', x + 3, y - 3, 2, 6)); };
  const campus = (t, lit) => {
    const x = 194, y = 78, b = 122; R('#1d071240', x + 4, b, 58, 4);
    R('#1d0712', x - 1, y - 1, 58, b - y + 1); R('#f9b8a2', x, y, 56, b - y); R('#cb2340', x - 3, y - 4, 62, 5); R('#1d0712', x + 13, y - 17, 30, 14); R('#f9b8a2', x + 14, y - 16, 28, 13); R('#cb2340', x + 11, y - 19, 34, 4);
    for (const wy of [6, 19]) for (const wx of [5, 16, 35, 46]) { R('#1d0712', x + wx - 1, y + wy - 1, 8, 9); R(lit || Math.floor(t * 2 + wx + wy) % 7 ? '#f5c22e' : '#a8630d', x + wx, y + wy, 6, 7); }
    R('#1d0712', x + 21, b - 16, 14, 16); R(lit ? '#5de6f0' : '#17123f', x + 23, b - 14, 10, 14); R('#1d0712', x + 24, y - 13, 8, 8); R('#5de6f0', x + 25, y - 12, 6, 6);
    R('#1d0712', x + 27, y - 40, 2, 22); const f = Math.floor(t * 4) % 2; R('#f5c22e', x + 29, y - 40 + f, 7, 9); R('#f5c22e', x + 36, y - 40 + 1 - f, 7, 9); R('#cb2340', x + 33, y - 37, 5, 3);
  };

  function draw(t) {
    c.drawImage(land, 0, 0); const S = spots[pick], total = lengths(S.path).reduce((a, b) => a + b, 0), me = along(S.path, dist), done = dist >= total;
    // creek
    R('#1d0712', 146, 171, 88, 32); R('#5a8df0', 147, 172, 86, 30); for (let i = 0; i < 9; i++) R('#b9d4ff', 150 + (rnd(i) * 74 + t * 4) % 74, 175 + i * 3, 7, 1);
    // breadcrumbs along the chosen way
    for (let d = 6; d < total; d += 9) { const p = along(S.path, d); if (p.leg < (S.rail || 0)) continue; const s = !done && d > dist && Math.floor(t * 8 - d / 9) % 5 === 0 ? 5 : 3; R(d <= dist ? '#f5c22e' : '#cb2340', p.x - s / 2, p.y - s / 2, s, s); }
    // traffic
    if (!(S.rail && !done && me.leg === 0)) train(76, 260 - (t * 34) % 330, true); train(150 + (t * 40) % 260 + 45, 36, false);
    [['#cb2340', 0, 26], ['#5de6f0', 120, 26]].forEach(([f, o, v]) => car(291, (t * v + o) % 250 - 15, true, f)); car(301, 235 - (t * 30 + 60) % 250, true, '#fff0c4');
    // stops
    for (const [id, s] of Object.entries(spots)) { const [x, y] = s.at, on = id === pick, r = on ? 8 + (Math.floor(t * 3) % 2) : 7; R('#1d0712', x - r, y - r, r * 2, r * 2); R(on ? '#f5c22e' : '#fff0c4', x - r + 2, y - r + 2, r * 2 - 4, r * 2 - 4); R(on ? '#cb2340' : '#7c86f2', x - 3, y - 3, 6, 6); }
    trees.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => tree(x, y, t, i)); campus(t, done);
    // you
    const age = t - arrived;
    if (S.rail && me.leg < S.rail && !done) train(me.x, me.y, true);
    else if (S.by === 'car' && !done) car(me.x, me.y, me.dy !== 0);
    else { const jump = done && age < .5 ? Math.sin(age / .5 * Math.PI) * 14 : 0, f = jump ? 2 : done || !begun ? 1 : Math.floor(dist / 6) & 1; R('#1d071250', me.x - 6, me.y + 1, 12, 3); c.save(); c.translate(Math.round(me.x), Math.round(me.y - 13 - jump)); if (me.dx < 0) c.scale(-1, 1); c.drawImage(run[f], -7, 0); c.restore(); }
    if (done && age < .9) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, d = age * 46; R(i % 2 ? '#f5c22e' : '#fff0c4', DOOR[0] + Math.cos(a) * d, DOOR[1] - 20 + Math.sin(a) * d + age * age * 30, 3, 3); }
    return { total, done };
  }

  routes.forEach((r) => {
    const li = document.createElement('li'); li.innerHTML = '<button type="button"><b></b><span></span></button>'; const b = li.firstChild; b.dataset.id = r.id; b.children[0].textContent = r.name; b.children[1].textContent = r.line; list.append(li);
    const l = document.createElement('span'), [x, y] = spots[r.id].at; l.textContent = r.label; l.dataset.id = r.id; l.style.left = `${x / W * 100}%`; l.style.top = `${(y + 11) / H * 100}%`; labels.append(l);
  });
  const go = $('#directions');
  function choose(id, user) {
    pick = id; dist = 0; arrived = -9; const r = routes.find((q) => q.id === id);
    section.querySelectorAll('[data-id]').forEach((e) => { const on = e.dataset.id === id; e.classList.toggle('on', on); if (e.matches('button')) e.setAttribute('aria-pressed', on); });
    $('#way').textContent = r.text; const q = new URLSearchParams({ api: 1, destination, travelmode: r.mode }); if (r.from) q.set('origin', r.from); go.href = `https://www.google.com/maps/dir/?${q}`;
    if (user) play('pick'); if (reduced) { dist = 1e4; draw(1); }
  }
  list.onclick = (e) => { const b = e.target.closest('button'); if (b) choose(b.dataset.id, true); };
  cv.onclick = (e) => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; const [id, d] = routes.map((q) => [q.id, Math.hypot(spots[q.id].at[0] - x, spots[q.id].at[1] - y)]).sort((a, b) => a[1] - b[1])[0]; if (d < 34) choose(id, true); };
  $('#address').textContent = address;
  const copy = $('#copy'); copy.onclick = async () => { try { await navigator.clipboard.writeText(address); copy.textContent = 'Copied'; play('coin'); } catch { getSelection().selectAllChildren($('#address')); copy.textContent = 'Press Ctrl+C'; } setTimeout(() => { copy.textContent = 'Copy address'; }, 1800); };
  choose(pick);
  if (!reduced) loop(cv, (t, dt) => {
    const r = cv.getBoundingClientRect(); begun ||= r.top + r.height * .5 < innerHeight; // set off once the map is properly in view
    const { total, done } = draw(t); if (begun && !done) { dist = Math.min(total, dist + dt * 78); if (dist >= total) arrived = t; }
  });
}
