let audioCtx = null;
let droneNodes = null;
let melodyTimer = null;
let isPlaying = false;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playNote(freq, duration = 2.6, gainPeak = 0.035, type = 'triangle') {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1400, now);
  filter.frequency.exponentialRampToValueAtTime(420, now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.05);
}

export function playSealChime() {
  // Ascending auspicious Raga Yaman shimmer
  const notes = [261.63, 329.63, 392.0, 523.25, 659.25];
  notes.forEach((f, i) => {
    setTimeout(() => playNote(f, 2.2, 0.04, 'sine'), i * 110);
  });
}

export function playRevealChime() {
  [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
    setTimeout(() => playNote(f, 1.8, 0.035, 'triangle'), i * 85);
  });
}

export function startAmbientMusic() {
  if (isPlaying) return true;
  const ctx = getCtx();
  if (!ctx) return false;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 2.0);

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(520, ctx.currentTime);

  // Soft Tanpura Sa-Pa-Sa drone (C3, G3, C4)
  const freqs = [130.81, 196.0, 261.63];
  const oscs = freqs.map((f, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = idx === 1 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(f, ctx.currentTime);
    g.gain.setValueAtTime(idx === 0 ? 0.5 : 0.28, ctx.currentTime);
    osc.connect(g);
    g.connect(lowpass);
    osc.start();
    return osc;
  });

  lowpass.connect(master);
  master.connect(ctx.destination);
  droneNodes = { oscs, master };
  isPlaying = true;

  // Gentle santoor/sitar Bhupali pentatonic notes (C4, D4, E4, G4, A4, C5)
  const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
  let step = 0;
  const pattern = [0, 2, 3, 4, 5, 3, 2, 1];
  melodyTimer = setInterval(() => {
    if (!isPlaying) return;
    const freq = scale[pattern[step % pattern.length]];
    playNote(freq, 2.8, 0.024, 'triangle');
    if (step % 3 === 0) {
      setTimeout(() => isPlaying && playNote(scale[(pattern[step % pattern.length] + 2) % scale.length], 2.2, 0.016, 'sine'), 420);
    }
    step += 1;
  }, 2400);

  return true;
}

export function stopAmbientMusic() {
  isPlaying = false;
  if (melodyTimer) {
    clearInterval(melodyTimer);
    melodyTimer = null;
  }
  if (droneNodes && audioCtx) {
    const { oscs, master } = droneNodes;
    try {
      master.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.25);
    } catch {}
    setTimeout(() => {
      oscs.forEach((o) => {
        try {
          o.stop();
        } catch {}
      });
    }, 600);
    droneNodes = null;
  }
}

export function isAmbientPlaying() {
  return isPlaying;
}
