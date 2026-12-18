'use strict';
/* Procedural Web Audio — no external files. Press roar, steam hiss,
   footsteps, decoy clink, bark, chimes, alert sting. */
const AudioSys = { ctx: null, master: null,
  init() {
    if (this.ctx || typeof window === 'undefined' || !window.AudioContext) return;
    this.ctx = new window.AudioContext();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  },
  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || game.muted) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(),
          g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur);
  },
  noise(dur, vol, freq, q) {
    if (!this.ctx || game.muted) return;
    const t = this.ctx.currentTime, len = this.ctx.sampleRate * dur,
          buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate),
          ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass';
    f.frequency.value = freq || 800; f.Q.value = q || 0.8;
    const g = this.ctx.createGain(); g.gain.value = vol || 0.2;
    src.connect(f); f.connect(g); g.connect(this.master); src.start(t);
  },
  play(name, data) {
    if (!this.ctx || game.muted) return;
    switch (name) {
      case 'step': if (!data.masked) this.noise(0.07, data.pallet ? 0.22 : 0.07,
                     data.pallet ? 320 : 900, 2); break;
      case 'roar': this.noise(3.0, 0.5, 130, 0.4); this.tone(58, 3.0, 'triangle', 0.3, 44); break;
      case 'steam': this.noise(1.4, 0.34, 3400, 0.5); break;
      case 'ink': this.noise(0.7, 0.22, 1800, 0.6); break;
      case 'throw': this.noise(0.25, 0.1, 1400, 1); break;
      case 'clink': this.tone(2093, 0.35, 'triangle', 0.2); this.tone(1568, 0.3, 'sine', 0.14); break;
      case 'plate': [880, 1174, 1568].forEach((f, i) =>
                     setTimeout(() => this.tone(f, 0.4, 'triangle', 0.18), i * 90)); break;
      case 'gold': this.tone(1568, 0.3, 'sine', 0.18); this.tone(2093, 0.45, 'sine', 0.14); break;
      case 'key': this.tone(1318, 0.25, 'triangle', 0.18); break;
      case 'gate': this.noise(0.8, 0.25, 300, 1.4); this.tone(196, 0.8, 'triangle', 0.16, 147); break;
      case 'locked': this.tone(220, 0.2, 'square', 0.08); break;
      case 'breaker': this.tone(1200, 0.12, 'square', 0.12, 300); this.noise(0.4, 0.2, 2400, 2); break;
      case 'vent': this.noise(0.5, 0.18, 700, 1); break;
      case 'suspicious': this.tone(740, 0.22, 'sine', 0.14, 988); break;
      case 'alert': this.tone(988, 0.4, 'square', 0.14, 1318); break;
      case 'bark': this.tone(340, 0.16, 'square', 0.2, 190);
                   setTimeout(() => this.tone(360, 0.16, 'square', 0.18, 200), 170); break;
      case 'caught': this.tone(392, 0.7, 'sawtooth', 0.16, 196); break;
      case 'clear': [659, 880, 1108, 1318].forEach((f, i) =>
                     setTimeout(() => this.tone(f, 0.55, 'triangle', 0.18), i * 130)); break;
    }
  }
};
