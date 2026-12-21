/* ==========================================================================
   Zero-Dependency Web Audio API Sound Engine
   ========================================================================== */

let ctx = null;
let masterGain = null;
let droneNodes = [];
let santoorTimer = null;
let ambientActive = false;

function ensureContext() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.85;
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function triggerTone(freq, startTime, duration, peakGain, type = "sine", filterFreq = 2200) {
  const c = ensureContext();
  if (!c || !masterGain) return;

  const osc = c.createOscillator();
  const filter = c.createBiquadFilter();
  const gain = c.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(filterFreq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

/**
 * Ascending auspicious chime triggered when opening the Royal Gateway.
 */
export function playSealChime() {
  const c = ensureContext();
  if (!c) return;
  const now = c.currentTime + 0.02;
  // Ascending C5 -> E5 -> G5 -> B5 -> C6 bell arpeggio
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
  notes.forEach((freq, i) => {
    const t = now + i * 0.11;
    triggerTone(freq, t, 1.35, 0.09, "triangle", 2600);
    triggerTone(freq * 2, t, 0.75, 0.028, "sine", 3400);
  });
}

/**
 * Celebratory shimmering chord triggered when revealing the Wedding Date.
 */
export function playRevealChime() {
  const c = ensureContext();
  if (!c) return;
  const now = c.currentTime + 0.02;
  // Celebratory Cmaj9 shimmering chord
  const chord = [523.25, 659.25, 783.99, 987.77, 1174.66];
  chord.forEach((freq, i) => {
    const t = now + i * 0.055;
    triggerTone(freq, t, 1.6, 0.075, "sine", 3200);
    triggerTone(freq * 1.5, t + 0.04, 1.1, 0.022, "triangle", 2800);
  });
}

/**
 * Soft warm filtered tanpura drone (C3 - G3 - C4) + gentle pentatonic santoor/sitar notes.
 */
export function startAmbientMusic() {
  const c = ensureContext();
  if (!c || ambientActive) return;
  ambientActive = true;

  const now = c.currentTime;
  const droneGain = c.createGain();
  const droneFilter = c.createBiquadFilter();

  droneFilter.type = "lowpass";
  droneFilter.frequency.setValueAtTime(420, now);

  droneGain.gain.setValueAtTime(0.0001, now);
  droneGain.gain.linearRampToValueAtTime(0.036, now + 1.4);

  droneFilter.connect(droneGain);
  droneGain.connect(masterGain);

  // C3 (130.81), G3 (196.00), C4 (261.63)
  const droneFreqs = [
    { f: 130.81, type: "sine" },
    { f: 196.0, type: "triangle" },
    { f: 261.63, type: "sine" }
  ];

  const oscs = droneFreqs.map(({ f, type }, idx) => {
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f + (idx === 2 ? 0.25 : 0), now);
    osc.connect(droneFilter);
    osc.start(now);
    return osc;
  });

  droneNodes.push({ oscs, droneGain });

  // Gentle pentatonic santoor/sitar motif (C4 D4 E4 G4 A4 C5 D5 E5)
  const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
  let step = 0;

  function schedulePluck() {
    if (!ambientActive || !ctx) return;
    const t = ctx.currentTime + 0.04;
    const note = scale[(step * 3 + Math.floor(Math.random() * 3)) % scale.length];
    triggerTone(note, t, 2.2, 0.024, "triangle", 1450);
    if (Math.random() > 0.45) {
      triggerTone(note * 2, t + 0.16, 1.4, 0.01, "sine", 2100);
    }
    step++;
    santoorTimer = window.setTimeout(schedulePluck, 1600 + Math.random() * 1700);
  }

  santoorTimer = window.setTimeout(schedulePluck, 900);
}

export function stopAmbientMusic() {
  ambientActive = false;
  if (santoorTimer) {
    clearTimeout(santoorTimer);
    santoorTimer = null;
  }
  if (ctx && droneNodes.length) {
    const now = ctx.currentTime;
    droneNodes.forEach(({ oscs, droneGain }) => {
      try {
        droneGain.gain.cancelScheduledValues(now);
        droneGain.gain.setTargetAtTime(0.0001, now, 0.2);
        setTimeout(() => {
          oscs.forEach((o) => {
            try { o.stop(); o.disconnect(); } catch (_) {}
          });
          try { droneGain.disconnect(); } catch (_) {}
        }, 650);
      } catch (_) {}
    });
  }
  droneNodes = [];
}

export function isAmbientPlaying() {
  return ambientActive;
}
