// Zero-asset procedural Web Audio feedback for tactile gardening feel:
// soil thump, bubbling water pour, shear snip, harvest chime, coins, and day-end bell.

let audioCtx = null;

function ensureContext(muted) {
  if (muted) return null;
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(ctx, freq, duration, type = 'sine', gainPeak = 0.12, delay = 0, endFreq = null) {
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playPlantSound(muted = false) {
  const ctx = ensureContext(muted);
  if (!ctx) return;
  playTone(ctx, 185, 0.11, 'triangle', 0.15, 0, 95);
  playTone(ctx, 320, 0.08, 'sine', 0.08, 0.04, 420);
}

export function playWaterSound(muted = false) {
  const ctx = ensureContext(muted);
  if (!ctx) return;
  const droplets = [440, 560, 490, 640, 520];
  droplets.forEach((f, idx) => {
    playTone(ctx, f, 0.075, 'sine', 0.07, idx * 0.035, f * 1.24);
  });
}

export function playHarvestSound(muted = false, isPrize = false) {
  const ctx = ensureContext(muted);
  if (!ctx) return;
  const notes = isPrize ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
  notes.forEach((n, idx) => {
    playTone(ctx, n, 0.14, 'triangle', 0.11, idx * 0.045);
  });
}

export function playCompostSound(muted = false) {
  const ctx = ensureContext(muted);
  if (!ctx) return;
  playTone(ctx, 210, 0.14, 'triangle', 0.11, 0, 150);
  playTone(ctx, 290, 0.12, 'sine', 0.08, 0.05, 360);
}

export function playCoinSound(muted = false) {
  const ctx = ensureContext(muted);
  if (!ctx) return;
  playTone(ctx, 880, 0.1, 'sine', 0.1, 0);
  playTone(ctx, 1318.5, 0.18, 'sine', 0.1, 0.07);
}

export function playDayEndChime(muted = false) {
  const ctx = ensureContext(muted);
  if (!ctx) return;
  playTone(ctx, 392, 0.24, 'triangle', 0.1, 0);
  playTone(ctx, 493.88, 0.24, 'triangle', 0.1, 0.12);
  playTone(ctx, 587.33, 0.34, 'sine', 0.11, 0.24);
}
