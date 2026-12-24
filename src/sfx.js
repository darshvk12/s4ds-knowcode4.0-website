let ac, on = localStorage.getItem('kc4-sound') !== 'off';
const seq = {
  coin: [[988, .07], [1319, .32]], pick: [[440, .05], [660, .07]], drop: [[440, .05], [300, .07]],
  bump: [[180, .05], [620, .06], [930, .1]], shot: [[900, .03], [500, .04]], hit: [[220, .04], [110, .08]],
  die: [[400, .1], [280, .1], [180, .1], [90, .25]], start: [[392, .08], [523, .08], [659, .08], [784, .2]],
};
// Phones only allow sound that is switched on inside a tap, and the coin lands after one.
['pointerup', 'touchend', 'keydown'].forEach((e) => addEventListener(e, () => { if (!on || !navigator.userActivation?.hasBeenActive) return; ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); }, { passive: true }));
export const soundOn = () => on;
export function setSound(v) { on = v; localStorage.setItem('kc4-sound', v ? 'on' : 'off'); }
export function play(name) {
  // Only ever called from things the visitor does; browsers block it otherwise.
  if (!on || !navigator.userActivation?.hasBeenActive) return;
  ac ||= new AudioContext();
  if (ac.state === 'suspended') ac.resume();
  let t = ac.currentTime;
  for (const [f, d] of seq[name]) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square'; o.frequency.value = f;
    g.gain.setValueAtTime(.045, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); t += d * .85;
  }
}
