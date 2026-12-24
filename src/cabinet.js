import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { clamp, smooth, loop, portrait, touch } from './util.js';
import { bugs, ship } from './shooter.js';
import { scenes } from './scenes.js';

const TAU = Math.PI * 2;
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const tex = (c, near) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (near) t.magFilter = THREE.NearestFilter; return t; };
let seed = 7; const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const star = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, q = i % 2 ? r * .25 : r; c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } c.fill(); };

const bodyArt = (logo) => canvas(1024, 1024, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#241a78'); g.addColorStop(.5, '#17104c'); g.addColorStop(1, '#3a0d3c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#f9b8a2'; c.beginPath(); c.moveTo(-40, 700); c.lineTo(1100, 560); c.lineTo(430, 1100); c.fill(); c.fillStyle = '#cb2340'; c.beginPath(); c.moveTo(30, 728); c.lineTo(980, 612); c.lineTo(430, 1050); c.fill();
  for (let i = 0; i < 60; i++) star(c, rand() * w, rand() * h, 4 + rand() * 16, ['#f5c22e', '#fff0c4', '#5de6f0', '#e85cd8'][i % 4]);
  c.fillStyle = '#ff8a3c'; c.beginPath(); c.arc(150, 330, 74, 0, TAU); c.fill(); c.strokeStyle = '#fff0c4'; c.lineWidth = 14; c.beginPath(); c.ellipse(150, 330, 128, 30, -.35, 0, TAU); c.stroke(); c.fillStyle = '#5de6f0'; c.beginPath(); c.arc(860, 290, 48, 0, TAU); c.fill();
});
const marqueeArt = (logo) => canvas(1024, 320, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#2f3bc4'); g.addColorStop(.5, '#7a2fb0'); g.addColorStop(1, '#2f3bc4'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.translate(w / 2, h / 2); for (let i = 0; i < 24; i += 2) { c.fillStyle = '#ffffff22'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 700, i * TAU / 24, (i + 1) * TAU / 24); c.fill(); } c.restore();
  for (let i = 0; i < 26; i++) star(c, rand() * w, rand() * h, 5 + rand() * 13, i % 2 ? '#f5c22e' : '#fff0c4'); if (logo) c.drawImage(logo, 62, 22, 900, 276);
});
const carpet = () => canvas(1024, 1024, (c, w, h) => { // every arcade had this carpet
  c.fillStyle = '#0c0820'; c.fillRect(0, 0, w, h); const f = ['#e85cd8', '#5de6f0', '#f5c22e', '#cb2340', '#7c86f2'];
  for (let i = 0; i < 90; i++) { const x = rand() * w, y = rand() * h, k = i % 4; c.save(); c.translate(x, y); c.rotate(rand() * TAU); c.strokeStyle = c.fillStyle = f[i % 5]; c.lineWidth = 7; c.beginPath(); if (k === 0) { c.arc(0, 0, 20, 0, 4); c.stroke(); } else if (k === 1) { c.moveTo(-36, 0); c.bezierCurveTo(-18, -34, 0, 34, 36, 0); c.stroke(); } else if (k === 2) { c.moveTo(0, -20); c.lineTo(20, 16); c.lineTo(-20, 16); c.closePath(); c.stroke(); } else { c.arc(0, 0, 7, 0, TAU); c.fill(); } c.restore(); }
});

// Side profile, as [z, y] in metres.
const P = { A: [.33, 0], B: [.33, .78], C: [.5, .9], D: [.5, .965], E: [.19, 1.085], F: [.05, 1.75], G: [.31, 1.86], I: [.33, 2.1], J: [-.45, 2.12] };
const side = [[-.47, 0], [.36, 0], [.36, .775], [.535, .885], [.535, .99], [.235, 1.12], [.12, 1.7], [.35, 1.83], [.375, 2.14], [-.47, 2.15]];
const W = .76;

export async function initCabinet(stage, onProgress) {
  const cv = stage.querySelector('#gl'), stick = stage.querySelector('.stick');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
  const logo = await new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = '/img/logo.svg'; });
  await Promise.all([document.fonts.load('40px "Jersey 25"'), document.fonts.load('20px "Jersey 10"')]);
  const small = Math.min(innerWidth, innerHeight) < 700, hero = stage.querySelector('.hero'), bar = document.querySelector('.bar');
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#05040c'); scene.fog = new THREE.Fog('#05040c', 5, 11);
  const cam = new THREE.PerspectiveCamera(32, 1, .05, 30);

  // live picture on the tube
  const sc = canvas(320, 240, () => {}), s = sc.getContext('2d'), screenTex = tex(sc); let credit = false;
  const dots = Array.from({ length: 60 }, () => [rand() * 320, rand() * 240, 6 + rand() * 26]);
  let fit = 1; // on a tall screen the picture shrinks as the camera closes in, so none of it is cropped
  function attract(t, p) {
    s.imageSmoothingEnabled = false; s.fillStyle = '#07060f'; s.fillRect(0, 0, 320, 240); dots.forEach((d) => { s.fillStyle = d[2] > 20 ? '#fff0c4' : '#5a4a8a'; s.fillRect(d[0] | 0, (d[1] + t * d[2]) % 240 | 0, 1, 1); });
    const a = 1 - smooth(.55, .72, p); if (a <= 0) return; s.save(); s.translate(160, 120); s.scale(fit, fit); s.translate(-160, -120); s.globalAlpha = a; s.imageSmoothingEnabled = true; if (logo) s.drawImage(logo, 30, 34, 260, 80); s.imageSmoothingEnabled = false;
    for (let r = 0; r < 2; r++) for (let q = 0; q < 8; q++) s.drawImage(bugs[r * 2 + (q & 1)][Math.floor(t * 2) & 1], Math.round(56 + q * 27 + Math.sin(t) * 14), 126 + r * 18, 16, 13);
    s.drawImage(ship, Math.round(150 + Math.sin(t * .9) * 90), 206, 20, 20); s.font = '26px "Jersey 25"'; s.textAlign = 'center'; s.fillStyle = '#f5c22e'; if (credit || Math.floor(t * 1.6) % 2) s.fillText(credit ? 'Credit 1. Get ready!' : 'Insert coin', 160, 192); s.restore();
  }
  const crtMat = (map, gain = .95) => new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, t: { value: 0 }, on: { value: 1 }, gain: { value: gain }, flat_: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D map;uniform float t,on,gain,flat_;
      void main(){vec2 c=u*2.-1.;float bend=.055*(1.-flat_);c*=1.+bend*dot(c.yx,c.yx);vec2 q=c*.5+.5;
      vec2 e=smoothstep(vec2(1.),vec2(.965),abs(c));float edge=mix(e.x*e.y,1.,flat_);float ca=.0016;
      vec3 k=vec3(texture2D(map,q+vec2(ca,0)).r,texture2D(map,q).g,texture2D(map,q-vec2(ca,0)).b);
      k*=.86+.14*sin(q.y*240.*6.2831);k*=1.+.05*sin(q.y*9.-t*3.);
      k=k*gain*on+vec3(.004,.004,.012);gl_FragColor=vec4(k*edge,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  const mainScreen = crtMat(screenTex);

  const std = (o) => new THREE.MeshStandardMaterial(o), art = tex(bodyArt()), marq = tex(marqueeArt(logo));
  const M = {
    art: std({ map: art, roughness: .45, metalness: .1 }), black: std({ color: '#0d0b16', roughness: .5, metalness: .2 }), deck: std({ map: tex(canvas(512, 256, (c) => { c.fillStyle = '#151038'; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 30; i++) star(c, rand() * 512, rand() * 256, 3 + rand() * 9, i % 3 ? '#7c86f2' : '#f5c22e'); })), roughness: .3, metalness: .2 }),
    mold: std({ color: '#ff4fa0', emissive: '#e02a80', emissiveIntensity: .75, roughness: .35 }), red: std({ color: '#d41f3c', roughness: .2 }), steel: std({ color: '#9aa', roughness: .25, metalness: .9 }),
    cyan: std({ color: '#5de6f0', emissive: '#22d6ea', emissiveIntensity: 1.7 }), pink: std({ color: '#ff8adf', emissive: '#ff3fc0', emissiveIntensity: 3.2 }), marq: new THREE.MeshBasicMaterial({ map: marq, color: new THREE.Color(.62, .62, .62) }),
    slot: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, .16, .12) }),
    sign: new THREE.MeshBasicMaterial({ map: tex(canvas(768, 112, (c) => { c.fillStyle = '#1a0e2c'; c.fillRect(0, 0, 768, 112); c.strokeStyle = '#8a6a9c'; c.lineWidth = 8; c.strokeRect(8, 8, 752, 96); c.font = '84px "Jersey 25"'; c.textAlign = 'center'; c.fillStyle = '#ff9ae6'; c.fillText('Insert coin to enter', 384, 82); })) }),
  };
  const G = { button: new THREE.CylinderGeometry(.021, .023, .022, 20), stick: new THREE.CylinderGeometry(.007, .007, .09, 10), knob: new THREE.SphereGeometry(.026, 20, 16) };
  const quad = (a, b, w = W, x0 = 0) => { const g = new THREE.BufferGeometry(), h = w / 2; g.setAttribute('position', new THREE.Float32BufferAttribute([x0 - h, a[1], a[0], x0 + h, a[1], a[0], x0 + h, b[1], b[0], x0 - h, b[1], b[0]], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g; };
  const shape = new THREE.Shape(side.map((p) => new THREE.Vector2(...p))), sideG = new THREE.ExtrudeGeometry(shape, { depth: .035, bevelEnabled: false });
  { const p = sideG.attributes.position, u = sideG.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + .5) / 2.1, p.getY(i) / 2.1); }
  const path = new THREE.CurvePath(); side.forEach((p, i) => { const q = side[(i + 1) % side.length]; path.add(new THREE.LineCurve3(new THREE.Vector3(0, p[1], p[0]), new THREE.Vector3(0, q[1], q[0]))); });
  const moldG = new THREE.TubeGeometry(path, 260, .0165, 8, true);
  const tilt = Math.atan2(P.E[0] - P.F[0], P.F[1] - P.E[1]), mid = new THREE.Vector3(0, (P.E[1] + P.F[1]) / 2 + .005, (P.E[0] + P.F[0]) / 2), nor = new THREE.Vector3(0, Math.sin(tilt), Math.cos(tilt));

  function build(screenMat) {
    const g = new THREE.Group(), add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    for (const d of [-1, 1]) { add(sideG, M.art, d * (W / 2 + .0175) + .0175).rotation.y = -Math.PI / 2; add(moldG, M.mold, d * (W / 2 + .0175)); }
    add(quad(P.A, P.B), M.art); add(quad(P.B, P.C), M.black); add(quad(P.C, P.D), M.black); add(quad(P.D, P.E), M.deck); add(quad(P.E, P.F), M.black); add(quad(P.F, P.G), M.black); add(quad(P.G, P.I), M.marq); add(quad(P.I, P.J), M.black);
    const scr = add(new THREE.PlaneGeometry(.66, .495), screenMat); scr.position.copy(mid).addScaledVector(nor, .006); scr.rotation.x = -tilt;
    add(new THREE.BoxGeometry(.5, .085, .02), M.black, 0, .6, .335); add(new THREE.PlaneGeometry(.485, .071), M.sign, 0, .6, .3465);
    add(new THREE.BoxGeometry(.19, .1, .024), M.steel, 0, .46, .335); add(new THREE.BoxGeometry(.17, .082, .026), M.black, 0, .46, .336); for (const d of [-1, 1]) add(new THREE.BoxGeometry(.014, .042, .008), M.slot, d * .042, .46, .35);
    const deck = new THREE.Group(); deck.position.set(0, (P.D[1] + P.E[1]) / 2, (P.D[0] + P.E[0]) / 2); deck.rotation.x = Math.atan2(P.E[1] - P.D[1], P.D[0] - P.E[0]); g.add(deck);
    const sticks = [-.27, .07].map((x, i) => { const j = new THREE.Group(); j.position.set(x, 0, .02); const a = new THREE.Mesh(G.stick, M.steel); a.position.y = .045; const b = new THREE.Mesh(G.knob, M.red); b.position.y = .1; j.add(a, b); deck.add(j); for (let k = 0; k < 3; k++) { const n = new THREE.Mesh(G.button, i ? M.pink : M.cyan); n.position.set(x + .09 + k * .062, .01, .03 - (k ? .022 : 0)); deck.add(n); } return j; });
    g.userData = { sticks }; return g;
  }
  const main = build(mainScreen); scene.add(main);
  // the rest of the row, each running a different track scene
  const extras = [['web', 1.2, -.35], ['chain', 2.4, -.7], ['sec', -1.2, -.35], ['xr', 3.6, -1.1]].map(([id, x, z], i) => { const c = canvas(160, 120, () => {}), T = tex(c, true), m = crtMat(T, .55), g = build(m); g.position.set(x, 0, z); g.rotation.y = -.05 * Math.sign(x); scene.add(g); return { id, x: c.getContext('2d'), T, m, i, g }; });

  const floorT = tex(carpet()); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(6, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), std({ map: floorT, roughness: .75 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), std({ color: '#2a1f5c', roughness: .9 })); wall.position.set(0, 3, -2.2); scene.add(wall);
  const light = (c, i, x, y, z, d = 4) => { const l = new THREE.PointLight(c, i, d, 1.8); l.position.set(x, y, z); scene.add(l); return l; };
  scene.add(new THREE.HemisphereLight('#6a70ff', '#3a0c34', .5));
  light('#b9c4ff', 2.6, 0, 2.0, .85); const glow = light('#7c86f2', .9, 0, 1.35, .7, 2.4); light('#ff4fa0', 5, 1.9, 2.6, 1.6, 6); light('#4f6bff', 6, -1.8, 2.2, 1.8, 6); light('#ffd9a0', 1.6, 0, .75, 1.5, 2.6);

  scene.traverse((o) => { if (!main.userData.sticks.includes(o) && o !== scene) { o.updateMatrix(); o.matrixAutoUpdate = false; } });

  const coin = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .011, 32), std({ color: '#ffd23e', emissive: '#c98a10', emissiveIntensity: .55, metalness: .8, roughness: .25 })); coin.visible = false; scene.add(coin); let coinT = -1, coin0 = 0, coinDone;

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 2 })); composer.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .45, .5, .92); composer.addPass(bloom); composer.addPass(new OutputPass());
  let aspect = 1, quality = 1, slow = 0, count = 0, before = 0, settled = false; const from = new THREE.Vector3(), look = new THREE.Vector3(), to = new THREE.Vector3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), tmp = new THREE.Object3D(), m4 = new THREE.Matrix4();
  const aim = (q, eye, at) => q.setFromRotationMatrix(m4.lookAt(eye, at, THREE.Object3D.DEFAULT_UP));
  function size() {
    const w = stick.clientWidth, h = stick.clientHeight; aspect = w / h; cam.aspect = aspect; cam.updateProjectionMatrix(); const d = Math.min(devicePixelRatio, small ? 1.6 : 1.75) * quality; renderer.setPixelRatio(d); renderer.setSize(w, h, false); composer.setPixelRatio(d); composer.setSize(w, h); bloom.setSize(w * d / 2, h * d / 2);
    let far = 4.65;
    if (portrait.matches) {
      // Frame the cabinet from marquee to coin slot in the space between the header and the headline.
      const head = bar.offsetHeight + 4, text = hero.offsetTop + hero.firstElementChild.offsetTop - 16, view = Math.max(1.76 * h / Math.max(120, text - head), 1.5 / aspect), y = 2.14 - view * (.5 - head / h);
      far = view / (2 * Math.tan(16 * Math.PI / 180)) + .34; from.set(-.3, y + .22, far); look.set(.1, y, 0);
    } else { from.set(-1.25, 1.42, 4.35); look.set(-.7, 1.16, 0); }
    scene.fog.near = far + .35; scene.fog.far = far + 6.35; extras[2].g.visible = portrait.matches; extras[3].g.visible = !portrait.matches;
    const f = Math.min(.495, .66 / aspect) * .94 / (2 * Math.tan(16 * Math.PI / 180)); to.copy(mid).addScaledVector(nor, f + .006); aim(q1, to, mid);
  }
  size(); new ResizeObserver(size).observe(stick);
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }; addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  let frame = 0;
  loop(stick, (t, dt) => {
    const p = onProgress(), k = smooth(0, .74, p); frame++;
    if (touch) { mouse.x = Math.sin(t * .55) * .7; mouse.y = Math.sin(t * .37) * .5; } // no pointer to follow, so drift
    mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 5); mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 5);
    tmp.position.copy(from); tmp.position.x += mouse.sx * .22; tmp.position.y -= mouse.sy * .1; aim(q0, tmp.position, look);
    // Interpolate distance geometrically so the push-in feels constant instead of rushing at the end.
    cam.position.lerpVectors(tmp.position, to, 1 - Math.pow(1 - k, 1.55)); cam.quaternion.slerpQuaternions(q0, q1, smooth(0, .8, k));
    if (portrait.matches) { aim(q2, cam.position, mid); cam.quaternion.slerpQuaternions(q0, q2, smooth(0, .5, k)); } // a narrow view has to stay centred on the tube
    if (k >= 1) { cam.position.copy(to); cam.quaternion.copy(q1); }
    fit = Math.min(1, 2 * cam.position.distanceTo(mid) * Math.tan(16 * Math.PI / 180) * aspect / .66 * 320 * .92 / 264); attract(t, p); screenTex.needsUpdate = true; mainScreen.uniforms.t.value = t; mainScreen.uniforms.flat_.value = smooth(.6, .76, p); bloom.strength = .45 - (portrait.matches ? .45 * smooth(0, .6, k) : .33 * k); glow.intensity = .9 + Math.sin(t * 7) * .06;
    main.userData.sticks.forEach((j) => { j.rotation.z = -mouse.sx * .35; j.rotation.x = mouse.sy * .3; });
    if (k < .7) { const on = extras.filter((q) => q.g.visible), e = on[frame % on.length]; scenes[e.id](e.x, t); e.T.needsUpdate = true; }
    if (coinT >= 0) { coinT = (performance.now() - coin0) / 850; const c = clamp(coinT), e = 1 - (1 - c) ** 3; coin.visible = true; coin.position.set(-.55 + e * .508, .25 + e * .21 + Math.sin(c * Math.PI) * .42, 1.3 - e * .94); coin.rotation.set(Math.PI / 2 * 0, 0, Math.PI / 2); coin.rotation.x = c * 14 * (1 - c); coin.rotation.y = (1 - e) * 5; if (coinT >= 1) { coin.visible = false; coinT = -1; credit = true; coinDone?.(); } }
    if (k >= 1) renderer.render(scene, cam); else {
      composer.render(dt);
      // Drop resolution a step whenever the device can't hold a smooth frame rate.
      slow += dt; if (++count === 40 && !settled) {
        const ms = slow / 40;
        // If the last drop bought nothing, the browser is capping the frame rate (battery saver): undo it and stop.
        if (before && ms > before * .92) { quality = Math.min(1, quality + .12); settled = true; size(); }
        else if (ms > .0205 && quality > .76) { before = ms; quality -= .12; size(); } else settled = true;
        slow = count = 0;
      }
    }
  });
  stick.classList.add('live');
  return { insert: () => new Promise((r) => { coinDone = r; coin0 = performance.now(); coinT = 0; }) };
}
