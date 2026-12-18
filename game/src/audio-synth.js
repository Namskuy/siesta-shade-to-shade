'use strict';
/* Tiny WebAudio synth: train clack, surface footsteps, coin ping,
   suspicion blip, alarm bell, snore. No audio files. */
LT.Audio = {
  ctx: null, muted: false, clackT: 0,
  init() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; } } },
  tone(freq, dur, type, vol, slide) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur);
  },
  noise(dur, vol, freq) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime, n = this.ctx.createBufferSource(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter();
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    n.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq || 800;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f).connect(g).connect(this.ctx.destination); n.start(t);
  },
  step(surface, sneak) { if (sneak) return; if (surface === 'metal') this.noise(0.07, 0.05, 2400); else if (surface === 'wood') this.tone(140, 0.09, 'triangle', 0.035, -50); else this.noise(0.05, 0.012, 500); },
  coin() { this.tone(1560, 0.12, 'sine', 0.05); this.tone(2090, 0.18, 'sine', 0.04); },
  ping() { this.tone(1900, 0.25, 'sine', 0.06, -300); },
  pickup() { this.tone(880, 0.12, 'triangle', 0.06); this.tone(1320, 0.2, 'triangle', 0.05); },
  suspicious() { this.tone(660, 0.14, 'square', 0.02, 220); },
  alarm() { for (let i = 0; i < 3; i++) setTimeout(() => this.tone(1180, 0.3, 'square', 0.045, -160), i * 180); },
  meow() { this.tone(720, 0.28, 'sawtooth', 0.025, 260); },
  bark() { this.noise(0.1, 0.07, 700); this.tone(220, 0.1, 'square', 0.04, -80); },
  smoke() { this.noise(0.35, 0.05, 600); },
  door() { this.tone(520, 0.2, 'triangle', 0.05, 180); },
  update(dt, playing) {
    if (!playing || !this.ctx || this.muted) return;
    this.clackT -= dt;
    if (this.clackT <= 0) { this.clackT = 0.92; this.noise(0.05, 0.018, 300); setTimeout(() => this.noise(0.05, 0.014, 260), 130); }
  }
};
