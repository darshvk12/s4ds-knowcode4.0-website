import { bitmap, clamp } from './util.js';
import { play } from './sfx.js';
const K = { r: '#cb2340', p: '#f9b8a2', y: '#f5c22e', c: '#5de6f0', m: '#e85cd8', w: '#fff0c4', k: '#07060f', o: '#ff8a3c', g: '#6fe07a' };
export const ship = bitmap(['......w......', '......w......', '.....www.....', '.....wcw.....', '.....wcw.....', '..r..www..r..', '..w.wwwww.w..', '..wwwwrwwww..', '.wwwwrrrwwww.', 'wwwwwrrrwwwww', 'w.wwwwwwwww.w', 'w..w.ooo.w..w', '......y......'], K);
const bug = (a, b) => [['.a.......a.', '..a.....a..', '...aaaaa...', '.a.akbka.a.', 'a.aaaaaaa.a', '.aabbabbaa.', 'a.aabababa.', '.a.aaaaa.a.', 'a...a.a...a'], ['...a...a...', '...a...a...', 'a..aaaaa..a', '.a.akbka.a.', '..aaaaaaa..', 'aaabbabbaaa', '..aabababa.', '.a.aaaaa.a.', 'a..a...a..a']].map((r) => bitmap(r.map((s) => s.replaceAll('b', '2').replaceAll('a', '1')), { 1: K[a], 2: K[b], k: K.k }));
export const bugs = [bug('r', 'y'), bug('m', 'w'), bug('g', 'y'), bug('c', 'r')];
const names = ['null', '404', 'NaN', 'typo', 'race', 'leak', '500', 'CORS'];

export function initShooter(cv, btn, bestEl) {
  const c = cv.getContext('2d'), W = 240, H = 300; let best = +localStorage.getItem('kc4-best') || 0; bestEl.textContent = best.toLocaleString('en-IN');
  let mode = 'idle', x, shots, foes, bombs, fx, score, lives, wave, cool, inv, dir, stepT, drop, seen = false; const keys = {}; let touchX = null, firing = false;
  const stars = Array.from({ length: 50 }, () => [Math.random() * W, Math.random() * H, 8 + Math.random() * 40]);
  const spawn = () => { foes = []; const rows = Math.min(5, 3 + Math.floor(wave / 2)); for (let r = 0; r < rows; r++) for (let q = 0; q < 8; q++) foes.push({ x: 24 + q * 24, y: 46 + r * 18 - 90, ty: 46 + r * 18, k: r % 4, dive: 0 }); dir = 1; drop = 0; };
  const start = () => { x = W / 2; shots = []; bombs = []; fx = []; score = 0; lives = 3; wave = 1; cool = inv = 0; spawn(); mode = 'play'; btn.hidden = true; cv.focus({ preventScroll: true }); cv.scrollIntoView({ block: 'center' }); play('start'); };
  const over = () => { mode = 'over'; btn.textContent = 'Play again'; btn.hidden = false; if (score > best) { best = score; localStorage.setItem('kc4-best', best); bestEl.textContent = best.toLocaleString('en-IN'); } };
  btn.onclick = start;
  cv.addEventListener('keydown', (e) => { if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) { e.preventDefault(); keys[e.key] = true; } if (e.key.toLowerCase() === 'p' && ['play', 'pause'].includes(mode)) mode = mode === 'play' ? 'pause' : 'play'; if (e.key === 'Enter' && ['idle', 'over'].includes(mode)) start(); });
  addEventListener('keyup', (e) => { keys[e.key] = false; });
  cv.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  const at = (e) => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); touchX = at(e); firing = true; if (mode === 'pause') mode = 'play'; });
  cv.addEventListener('pointermove', (e) => { if (firing) touchX = at(e); });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { firing = false; touchX = null; });
  new IntersectionObserver(([e]) => { seen = e.intersectionRatio > .25; if (!seen && mode === 'play') mode = 'pause'; if (seen && !raf) { last = 0; raf = requestAnimationFrame(tick); } }, { threshold: [0, .25, .5] }).observe(cv);
  const boom = (X, Y, txt) => { for (let i = 0; i < 14; i++) { const a = Math.random() * 6.3, s = 20 + Math.random() * 60; fx.push({ x: X, y: Y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: .5, f: [K.y, K.o, K.w][i % 3] }); } if (txt) fx.push({ x: clamp(X, 34, W - 34), y: Y, vx: 0, vy: -16, l: .9, t: txt }); };
  const text = (s, X, Y, z, f, al = 'left') => { c.font = `${z}px "Jersey 10"`; c.textAlign = al; c.fillStyle = f; c.fillText(s, X, Y); };
  function step(dt, t) {
    const v = 150 * dt; if (keys.ArrowLeft) x -= v; if (keys.ArrowRight) x += v; if (touchX !== null) x += clamp(touchX - x, -v * 1.6, v * 1.6); x = clamp(x, 10, W - 10);
    cool -= dt; inv -= dt; if ((keys[' '] || firing) && cool <= 0) { shots.push({ x, y: H - 34 }); cool = .2; play('shot'); }
    shots.forEach((s) => { s.y -= 260 * dt; });
    const sp = (14 + wave * 5) * (1 + (1 - foes.length / 40) * 1.4); let edge = false;
    foes.forEach((f) => { if (f.dive) { f.y += (70 + wave * 8) * dt; f.x += Math.sin(t * 5 + f.k) * 50 * dt; if (f.y > H + 10) { f.y = -10; f.dive = 0; } } else { f.ty += drop; f.y += (f.ty - f.y) * Math.min(1, dt * 6); f.x += dir * sp * dt; if ((dir > 0 && f.x > W - 12) || (dir < 0 && f.x < 12)) edge = true; } }); drop = 0; if (edge) { dir *= -1; drop = 7; }
    if (Math.random() < dt * (.25 + wave * .1) && foes.length) foes[Math.floor(Math.random() * foes.length)].dive = 1;
    if (Math.random() < dt * (.5 + wave * .22) && foes.length) { const f = foes[Math.floor(Math.random() * foes.length)]; bombs.push({ x: f.x, y: f.y }); }
    bombs.forEach((b) => { b.y += (80 + wave * 8) * dt; });
    for (const s of shots) for (const f of foes) if (!f.dead && !s.dead && Math.abs(s.x - f.x) < 8 && Math.abs(s.y - f.y) < 8) { s.dead = f.dead = true; const pts = (f.dive ? 100 : 40) + (3 - f.k) * 10; score += pts; boom(f.x, f.y, `${names[Math.floor(Math.random() * names.length)]} fixed`); play('hit'); }
    const hurt = (o) => Math.abs(o.x - x) < 9 && Math.abs(o.y - (H - 24)) < 9;
    if (inv <= 0) for (const o of [...bombs, ...foes]) if (hurt(o)) { o.dead = true; lives--; inv = 1.6; boom(x, H - 24); play('die'); break; }
    if (foes.some((f) => !f.dive && f.ty > H - 46)) lives = 0;
    shots = shots.filter((s) => !s.dead && s.y > -5); foes = foes.filter((f) => !f.dead); bombs = bombs.filter((b) => !b.dead && b.y < H);
    if (lives <= 0) return over(); if (!foes.length) { wave++; score += 250; spawn(); play('start'); }
  }
  let last = 0, raf = 0;
  function tick(ms) {
    raf = seen && !document.hidden ? requestAnimationFrame(tick) : 0; const t = ms / 1000, dt = Math.min(.04, last ? (ms - last) / 1000 : 0); last = ms;
    c.imageSmoothingEnabled = false; c.fillStyle = '#080516'; c.fillRect(0, 0, W, H); stars.forEach((s) => { if (mode !== 'pause') s[1] = (s[1] + s[2] * dt) % H; c.fillStyle = s[2] > 30 ? '#fff0c4' : '#5a4a8a'; c.fillRect(s[0] | 0, s[1] | 0, 1, 1); });
    if (mode === 'play') step(dt, t);
    if (mode === 'idle') { for (let r = 0; r < 4; r++) for (let q = 0; q < 7; q++) c.drawImage(bugs[r][Math.floor(t * 2) & 1], Math.round(32 + q * 25 + Math.sin(t) * 12), 52 + r * 20); c.drawImage(ship, Math.round(W / 2 - 13 + Math.sin(t * .8) * 60), H - 48, 26, 26); }
    else {
      foes.forEach((f) => c.drawImage(bugs[f.k][Math.floor(t * 3) & 1], Math.round(f.x - 5), Math.round(f.y - 4))); c.fillStyle = K.c; shots.forEach((s) => c.fillRect(Math.round(s.x) - 1, Math.round(s.y), 2, 7)); c.fillStyle = K.o; bombs.forEach((b) => c.fillRect(Math.round(b.x) - 1, Math.round(b.y), 2, 5));
      if (mode !== 'over' && (inv <= 0 || Math.floor(t * 12) & 1)) c.drawImage(ship, Math.round(x - 6), H - 32);
      fx = fx.filter((p) => (p.l -= dt) > 0); fx.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; if (p.t) text(p.t, p.x, p.y, 13, K.w, 'center'); else { c.fillStyle = p.f; c.fillRect(p.x | 0, p.y | 0, 2, 2); } });
      text(`Score ${score}`, 8, 15, 16, K.w); text(`Wave ${wave}`, W - 8, 15, 16, K.y, 'right'); for (let i = 0; i < lives; i++) c.drawImage(ship, W / 2 - 18 + i * 13, 5, 10, 10);
      if (mode === 'pause') { text('Paused', W / 2, 140, 40, K.w, 'center'); text('Press P or tap to resume', W / 2, 162, 16, K.p, 'center'); }
      if (mode === 'over') { text('Game over', W / 2, 130, 44, K.w, 'center'); text(score && score >= best ? `New best: ${score}` : `Score ${score}. Best ${best}`, W / 2, 156, 20, K.y, 'center'); }
    }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') mode = 'pause'; } else if (seen && !raf) { last = 0; raf = requestAnimationFrame(tick); } });
}
