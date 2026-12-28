// Plays notes with the browser's own synthesiser and reports the current beat.
(function (root) {
  const SM = root.SM = root.SM || {};
  const TONE = { trumpet: ['sawtooth', 2200], flute: ['triangle', 3500], trombone: ['sawtooth', 1300], cello: ['sawtooth', 900], violin: ['sawtooth', 2600], clarinet: ['square', 1500] };
  let ctx = null, now = null;
  const audio = () => { ctx = ctx || new (root.AudioContext || root.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };

  function stop() {
    if (!now) return;
    const n = now; now = null;
    cancelAnimationFrame(n.raf); clearTimeout(n.timer);
    n.out.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
    n.oscs.forEach((o) => { try { o.stop(ctx.currentTime + 0.1); } catch (e) { /* already ended */ } });
  }
  function play({ staves, bpm, inst, onBeat, onEnd }) {
    stop();
    const ac = audio(), out = ac.createGain(), spb = 60 / bpm, t0 = ac.currentTime + 0.12, [type, cut] = TONE[inst] || TONE.flute, me = { out, oscs: [] };
    out.gain.value = 0.8 / staves.length; out.connect(ac.destination);
    let end = 0;
    staves.forEach((notes, si) => notes.forEach((n) => {
      const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), a = t0 + n.t * spb, z = a + n.d * spb * 0.95, v = si ? 0.13 : 0.22;
      end = Math.max(end, n.t + n.d);
      o.type = type; o.frequency.value = 440 * 2 ** ((n.m - 69) / 12); f.type = 'lowpass'; f.frequency.value = cut;
      g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + 0.02); g.gain.linearRampToValueAtTime(v * 0.75, Math.max(a + 0.03, z - 0.04)); g.gain.linearRampToValueAtTime(0, z + 0.01);
      o.connect(f); f.connect(g); g.connect(out); o.start(a); o.stop(z + 0.05); me.oscs.push(o);
    }));
    now = me;
    const tick = () => { if (now !== me) return; const b = (ac.currentTime - t0) / spb; if (b >= end) { stop(); onEnd(); return; } onBeat(b); me.raf = requestAnimationFrame(tick); };
    tick();
  }
  function beep(m, inst) { play({ staves: [[{ m, t: 0, d: 0.6 }]], bpm: 90, inst, onBeat() {}, onEnd() {} }); }
  Object.assign(SM, { player: { play, stop, beep, audio, get on() { return !!now; } } });
})(globalThis);
