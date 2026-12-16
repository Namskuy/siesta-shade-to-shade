// audio.js — every sound is synthesized with WebAudio: cicadas in the heat,
// footsteps that change with the surface under you, a cat's meow, the church
// bell when the village alarm rises, an olive's plip, the gelato jingle.
// No audio files, no network. Audio only starts after the player's first
// input, as browsers require.

var AudioEngine = { ctx: null, master: null, cicadaTimer: 0, enabled: true };

function wakeAudioOnFirstInput() {
  if (AudioEngine.ctx || !window.AudioContext) return;
  try {
    AudioEngine.ctx = new window.AudioContext();
    AudioEngine.master = AudioEngine.ctx.createGain();
    AudioEngine.master.gain.value = 0.5;
    AudioEngine.master.connect(AudioEngine.ctx.destination);
  } catch (e) { AudioEngine.ctx = null; }
}

function playTone(freqFrom, freqTo, seconds, type, volume, delay) {
  var ctx = AudioEngine.ctx;
  if (!ctx || !AudioEngine.enabled) return;
  var t0 = ctx.currentTime + (delay || 0);
  var osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
  gain.gain.setValueAtTime(volume || 0.15, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
  osc.connect(gain); gain.connect(AudioEngine.master);
  osc.start(t0); osc.stop(t0 + seconds + 0.02);
}

function playNoiseBurst(seconds, filterFreq, volume, delay) {
  var ctx = AudioEngine.ctx;
  if (!ctx || !AudioEngine.enabled) return;
  var t0 = ctx.currentTime + (delay || 0);
  var len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  var data = buffer.getChannelData(0);
  for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  var src = ctx.createBufferSource(); src.buffer = buffer;
  var filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = filterFreq; filter.Q.value = 0.9;
  var gain = ctx.createGain(); gain.gain.value = volume;
  src.connect(filter); filter.connect(gain); gain.connect(AudioEngine.master);
  src.start(t0);
}

// Footsteps tell you the surface: gravel crunches loud, grass whispers,
// carpet and shade-stone are near silent. Guard footsteps use the same voice
// at lower volume so you can hear a grandmother round the corner.
function playFootstep(surface, volumeScale) {
  var v = volumeScale || 1;
  if (surface === 'gravel') playNoiseBurst(0.09, 2400, 0.20 * v);
  else if (surface === 'grass') playNoiseBurst(0.10, 900, 0.07 * v);
  else if (surface === 'carpet') playNoiseBurst(0.06, 500, 0.025 * v);
  else playNoiseBurst(0.05, 1500, 0.06 * v);
}
function playCatMeow() {
  playTone(720, 1180, 0.16, 'sawtooth', 0.05);
  playTone(1180, 640, 0.28, 'sawtooth', 0.05, 0.14);
}
function playOlivePlip() { playTone(520, 180, 0.12, 'sine', 0.16); }
function playSuspicionTick() { playTone(1320, 1320, 0.05, 'square', 0.035); }
function playAlarmBell() {
  playTone(659, 655, 0.9, 'triangle', 0.20);
  playTone(988, 984, 0.7, 'sine', 0.10);
  playTone(659, 655, 0.9, 'triangle', 0.16, 0.45);
}
function playCaughtSting() {
  playTone(392, 392, 0.18, 'square', 0.10);
  playTone(311, 311, 0.18, 'square', 0.10, 0.16);
  playTone(233, 220, 0.5, 'square', 0.12, 0.32);
}
function playGelatoJingle() {
  var notes = [523, 659, 784, 1047, 784, 1047];
  for (var i = 0; i < notes.length; i++) playTone(notes[i], notes[i], 0.22, 'triangle', 0.16, i * 0.13);
}
function playParasolWhoosh() { playNoiseBurst(0.22, 700, 0.12); }
function playHeatWarning() { playTone(880, 880, 0.08, 'square', 0.05); playTone(880, 880, 0.08, 'square', 0.05, 0.14); }

// Cicadas saw away in the midday heat; they fall silent the moment a
// grandmother is suspicious, which is itself a stealth cue.
function updateCicadaAmbience(dt, villageCalm) {
  if (!AudioEngine.ctx) return;
  AudioEngine.cicadaTimer -= dt;
  if (AudioEngine.cicadaTimer <= 0) {
    AudioEngine.cicadaTimer = 0.7 + Math.random() * 0.9;
    if (villageCalm) {
      for (var i = 0; i < 5; i++) playNoiseBurst(0.05, 5200, 0.018, i * 0.09);
    }
  }
}
