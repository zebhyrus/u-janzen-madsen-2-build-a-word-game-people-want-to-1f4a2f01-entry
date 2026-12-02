// WORDWEAVE sounds: tiny WebAudio bleeps, no audio files, no network.
// One job: turn game events into short oscillator tones. Silent until the
// player first interacts, so browsers never block it.
let context = null;
let muted = false;

function ensureContext() {
  if (context) return context;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
  } catch {
    context = null;
  }
  return context;
}

function tone(frequency, startAt, length, type, volume) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(volume || 0.08, ctx.currentTime + startAt + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + startAt);
    osc.stop(ctx.currentTime + startAt + length + 0.02);
  } catch {
    // Sound is decoration: never let it break the game.
  }
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

export function playClick() {
  tone(620, 0, 0.05, 'triangle', 0.05);
}

export function playPick() {
  tone(740, 0, 0.05, 'sine', 0.05);
}

export function playValid() {
  tone(523, 0, 0.09, 'sine', 0.09);
  tone(659, 0.07, 0.09, 'sine', 0.09);
  tone(784, 0.14, 0.14, 'sine', 0.09);
}

export function playChain() {
  tone(523, 0, 0.08, 'sine', 0.09);
  tone(659, 0.06, 0.08, 'sine', 0.09);
  tone(784, 0.12, 0.08, 'sine', 0.09);
  tone(1047, 0.18, 0.16, 'sine', 0.1);
}

export function playInvalid() {
  tone(180, 0, 0.16, 'sawtooth', 0.05);
  tone(140, 0.1, 0.18, 'sawtooth', 0.05);
}

export function playLevelUp() {
  tone(392, 0, 0.1, 'triangle', 0.09);
  tone(523, 0.09, 0.1, 'triangle', 0.09);
  tone(659, 0.18, 0.16, 'triangle', 0.1);
}

export function playTick() {
  tone(880, 0, 0.04, 'square', 0.03);
}

export function playGameOver() {
  tone(392, 0, 0.18, 'triangle', 0.09);
  tone(330, 0.16, 0.18, 'triangle', 0.09);
  tone(262, 0.32, 0.3, 'triangle', 0.09);
}
