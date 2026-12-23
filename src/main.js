import '@fontsource/jersey-25'; import '@fontsource/jersey-10'; import '@fontsource-variable/familjen-grotesk'; import './style.css'; import './sections.css'; import './motion.css';
import { config } from './config.js'; import { tracks, ideas } from './tracks.js'; import { drawPair, scenes } from './scenes.js';
import { initLevel } from './level.js'; import { initShooter } from './shooter.js'; import { play, setSound, soundOn } from './sfx.js';
import { bitmap, loop, progress, reduced, smooth } from './util.js'; import { initPrizes } from './prizes.js'; import { initVenue } from './venue.js'; import { seasons, faqs, icons, routes } from './content.js'; import { initMotion, swap } from './motion.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ext = (a, url) => { a.href = url; a.target = '_blank'; a.rel = 'noopener'; };

/* ── details from config ── */
$$('[data-register]').forEach((a) => { ext(a, config.registerUrl || config.instagram); if (!config.registerUrl) { a.textContent = 'Get notified'; a.title = 'Opens S4DS on Instagram'; }; });
$('[data-dates]').textContent = config.dates || 'Announced soon'; $('[data-venue]').textContent = config.venue; $('[data-prize]').textContent = config.prizePool || 'Announced soon';
$$('[data-email]').forEach((a) => { a.href = `mailto:${config.email}`; if ('show' in a.dataset) a.textContent = config.email; });
ext($('[data-ig]'), config.instagram); ext($('[data-web]'), config.website); if (config.whatsappUrl) { $('[data-wa]').hidden = false; ext($('[data-wa]'), config.whatsappUrl); }
$('#s4prize').textContent = config.prizePool ? `Season 4 plays for ${config.prizePool}.` : 'Season 4 prizes are announced soon.';
$('#sched-note').textContent = [!reduced && 'Scroll to run the whole event.', !config.scheduleConfirmed && 'These are season 3 times; season 4 times will be confirmed.'].filter(Boolean).join(' ');
if (config.startsAt) {
  const el = $('#clock'), timed = config.startsAt.includes('T'), end = +new Date(timed ? config.startsAt : `${config.startsAt}T00:00:00+05:30`);
  const upd = () => { const s = Math.floor((end - Date.now()) / 1000), d = Math.ceil(s / 86400); el.hidden = !(s > 0); el.textContent = timed ? `Starts in ${Math.floor(s / 86400)}d ${Math.floor(s / 3600) % 24}h ${Math.floor(s / 60) % 60}m ${s % 60}s` : `${d} ${d === 1 ? 'day' : 'days'} to go`; };
  upd(); setInterval(upd, 1000);
}

/* ── bar ── */
const bar = $('.bar'), menu = $('#menu'), burger = $('#burger'), toggle = (o) => { menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
burger.onclick = () => toggle(!menu.classList.contains('open')); menu.onclick = (e) => e.target.closest('a') && toggle(false); addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { toggle(false); burger.focus(); } });
const snd = $('#sound'); snd.setAttribute('aria-pressed', soundOn()); snd.onclick = () => { setSound(!soundOn()); snd.setAttribute('aria-pressed', soundOn()); play('pick'); };
const spy = new IntersectionObserver((es) => es.forEach((e) => { const a = $(`#menu a[href="#${e.target.id}"]`); if (a) e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }), { rootMargin: '-45% 0px -50%' }); $$('main section[id]').forEach((s) => spy.observe(s));

/* ── intro ── */
const stage = $('.stage'), hero = $('.hero'), title = $('#title'); let cab;
function intro() { const p = progress(stage), a = 1 - smooth(.06, .26, p), b = smooth(.7, .82, p); hero.style.opacity = a; hero.style.visibility = a > .01 ? 'visible' : 'hidden'; title.style.opacity = b; title.style.setProperty('--b', b); title.classList.toggle('show', b > .01); bar.classList.toggle('solid', p > .02); return p; }
addEventListener('scroll', intro, { passive: true }); addEventListener('resize', intro); intro();
// The boot screen in index.html waits for the script, the fonts and the 3D cabinet.
const boot = window.boot || (() => {}); boot(.35); Promise.allSettled(['1em "Jersey 25"', '1em "Familjen Grotesk Variable"'].map((f) => document.fonts.load(f))).then(() => boot(.55));
import('./cabinet.js').then((m) => { boot(.8); return m.initCabinet(stage, () => progress(stage)); }).then((c) => { cab = c; }).catch((e) => console.warn('3D intro unavailable, showing the still instead.', e)).finally(() => boot(1));
const endY = () => stage.offsetTop + (stage.offsetHeight - innerHeight) * .95;
function travel(y, ms) { return new Promise((res) => { const y0 = scrollY, t0 = performance.now(); let stop = false; const halt = () => { stop = true; }; const ev = ['wheel', 'touchstart', 'keydown']; ev.forEach((n) => addEventListener(n, halt, { once: true, passive: true })); (function f(now) { const k = Math.min(1, Math.max(0, (now - t0) / ms)); scrollTo({ top: y0 + (y - y0) * k, behavior: 'instant' }); if (k < 1 && !stop) requestAnimationFrame(f); else { ev.forEach((n) => removeEventListener(n, halt)); res(!stop); } })(t0); }); }
$('#coin').onclick = async (e) => { const b = e.currentTarget; if (b.disabled) return; b.disabled = true; if (cab && !reduced) await cab.insert(); play('coin'); if (reduced) scrollTo(0, endY()); else await travel(endY(), 2600); title.focus({ preventScroll: true }); b.disabled = false; };
$('.skip').onclick = (e) => { e.preventDefault(); scrollTo({ top: endY(), behavior: 'instant' }); title.focus({ preventScroll: true }); };
const film = $('#film'), vid = $('video', film); $('#reveal').onclick = () => { film.showModal(); vid.play().catch(() => {}); }; film.onclose = () => vid.pause(); film.onclick = (e) => { if (e.target === film) film.close(); };

/* ── the three tracks ── */
config.tracks.forEach((t, i) => {
  const li = document.createElement('li'); li.innerHTML = '<div class="crt"><canvas width="160" height="120" aria-hidden="true"></canvas></div><p></p><h3></h3><p></p>';
  const [, no, name, text] = li.children, cv = $('canvas', li), c = cv.getContext('2d');
  no.textContent = `Track ${i + 1}`; name.textContent = t.name || 'Locked'; text.textContent = t.name ? t.text : 'Name revealed soon.';
  $('#screens').append(li);
  const draw = (s) => {
    if (t.name) return scenes[t.scene](c, s + i * 2);
    c.fillStyle = '#0a0814'; c.fillRect(0, 0, 160, 120);
    const f = Math.floor(s * 10); for (let k = 0; k < 260; k++) { const r = Math.abs(Math.sin((k + 1) * 12.9 + f * 7.3 + i * 31) * 43758) % 1, q = Math.abs(Math.sin((k + 1) * 78.2 + f * 3.1) * 12543) % 1; c.fillStyle = k % 3 ? '#2b2370' : '#5a4a8a'; c.fillRect(Math.floor(r * 80) * 2, Math.floor(q * 60) * 2, 4, 2); }
    c.fillStyle = '#0a0814'; c.fillRect(56, 24, 48, 72); c.font = '88px "Jersey 25"'; c.textAlign = 'center'; c.fillStyle = ['#f5c22e', '#5de6f0', '#ff6fc4'][i]; c.fillText('?', 80, 90);
  };
  if (reduced) document.fonts.load('88px "Jersey 25"').then(() => draw(1)); else loop(cv, draw);
});

/* ── domains ── */
let picks = ['ai', 'sec'], peek = null; const list = $('#track-list'), by = Object.fromEntries(tracks.map((t) => [t.id, t]));
tracks.forEach((t) => { const li = document.createElement('li'); li.innerHTML = `<button type="button" data-id="${t.id}"><i aria-hidden="true"></i><b></b><span></span></button>`; $('b', li).textContent = t.name; $('span', li).textContent = t.text; list.append(li); });
function paint() { const ids = tracks.map((t) => t.id).filter((i) => picks.includes(i)); $$('button', list).forEach((b) => b.setAttribute('aria-pressed', picks.includes(b.dataset.id))); $('#combo-name').textContent = ids.map((i) => by[i].name).join(' + ') || 'Nothing picked yet'; $('#combo-idea').textContent = ids.length === 2 ? ideas[ids.join('+')] : ids.length ? 'Now pick a second domain to go with it.' : 'Pick two domains from the list.'; }
list.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const id = b.dataset.id; if (picks.includes(id)) { picks = picks.filter((x) => x !== id); play('drop'); } else { picks = [...picks, id].slice(-2); play('pick'); } peek = null; paint(); swapCombo(); };
const swapCombo = () => { swap($('#combo-name'), 'wipe'); swap($('#combo-idea'), 'rise'); };
$('#shuffle').onclick = () => { const was = picks.join(); do picks = tracks.map((t) => t.id).sort(() => Math.random() - .5).slice(0, 2); while (picks.join() === was); play('pick'); paint(); swapCombo(); };
paint(); { const cv = $('#scene'), x = cv.getContext('2d'); const draw = (t) => { const ids = tracks.map((q) => q.id).filter((i) => picks.includes(i)); if (ids.length) drawPair(x, ids, t); else { x.fillStyle = '#07060f'; x.fillRect(0, 0, 320, 240); x.fillStyle = '#fff0c4'; x.font = '32px "Jersey 25"'; x.textAlign = 'center'; x.fillText('Pick two domains', 160, 128); } }; if (reduced) { draw(2); new MutationObserver(() => draw(2)).observe(list, { attributes: true, subtree: true }); } else loop(cv, draw); }

initLevel($('#schedule'), config.schedule, config.startsAt);

/* ── high scores ── */
const teams = [['1st', 'Deadcode Labs', '₹50,000', 'dc', 'winners'], ['2nd', 'Raven Claw', '₹30,000', 'rc', 'first runners-up'], ['3rd', 'Team SKI', '₹20,000', 'ski', 'second runners-up']];
const board = $('#board'); function show(i) { const [, n, , f, r] = teams[i]; $$('tr', board).forEach((x, j) => { x.classList.toggle('on', i === j); $('button', x).setAttribute('aria-pressed', i === j); }); $('#photo').src = `/img/${f}.webp`; $('#photo').alt = `${n} on stage with their prize cheque at KnowCode 3.0`; $('#photo-cap').textContent = `${n}, season 3 ${r}`; }
teams.forEach(([r, n, p], i) => { const tr = document.createElement('tr'); tr.innerHTML = `<td>${r}</td><td><button type="button">${n}</button></td><td>${p}</td>`; tr.onclick = () => { const same = tr.classList.contains('on'); show(i); play('pick'); if (!same) { $('#photo').decode().catch(() => {}).then(() => swap($('#photo'), 'wipe')); swap($('#photo-cap'), 'rise'); } }; board.append(tr); }); show(0);

/* ── save files, entry steps, FAQ ── */
seasons.forEach((s) => { const li = document.createElement('li'); const img = bitmap(icons[s.icon], { r: '#cb2340', w: '#fff0c4', g: '#2f9e5a', d: '#12603a', b: '#a8630d', c: '#5de6f0', s: '#6b7090', y: '#1d0712', p: '#5de6f0' }).toDataURL(); li.innerHTML = `<img src="${img}" alt="" width="88" height="88"><div><p>Season ${s.n}</p><h3>${s.theme}</h3><p>${s.text}</p></div><time>${s.when || config.dates || 'Dates announced soon'}</time>`; if (s.n === 4) li.className = 'new'; $('#slots').append(li); });
const step = (id, url, link, rest, soon) => { const p = $(id); if (url) { const a = document.createElement('a'); ext(a, url); a.textContent = link; p.append(a, rest); } else p.textContent = soon; };
step('#step-reg', config.registerUrl, 'Open Devfolio', ', sign in and apply with your team.', 'Sign in and apply with your team. The link goes up when registration opens.');
step('#step-abs', config.abstractUrl, 'Open the form', '. Only the team leader fills it in.', 'Describe your idea in the form. Only the team leader fills it in.');
step('#step-wa', config.whatsappUrl, 'Join the group', ' for updates and announcements.', 'Updates and announcements land there first.');
$('#faq-note').textContent = config.faqConfirmed ? '' : 'These answers are from season 3. We will update them if anything changes.';
faqs.forEach(([q, a]) => { const d = document.createElement('details'); d.innerHTML = `<summary>${q}</summary><p>${a}</p>`; $('#faqs').append(d); });

/* ── prize pool, venue ── */
$('#total').textContent = config.prizePool; $('#split-note').textContent = config.prizeSplitConfirmed ? 'Three teams take it home. Here is how it splits.' : 'Three teams take it home. This is how season 3 split it; the season 4 split will be confirmed.';
initPrizes($('#prizes'), config.prizeSplit);
initVenue($('#venue'), { routes, address: config.address, destination: 'K J Somaiya Institute of Technology, Sion, Mumbai' });

initShooter($('#game'), $('#start'), $('#best'));

initMotion();

/* ── continue? ── */
{ const c = $('#count'); let n = 9, id; if (!reduced) new IntersectionObserver(([e]) => { clearInterval(id); if (e.isIntersecting) { n = 9; c.textContent = n; id = setInterval(() => { n = n ? n - 1 : 9; c.textContent = n; swap(c, 'tick'); }, 1000); } }, { threshold: .6 }).observe(c); }
