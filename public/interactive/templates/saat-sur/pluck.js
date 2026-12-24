/* Plucked strings, made in the browser (Karplus-Strong), so there are no sound files to download.
   They are played as sound files all the same: iPhones let a drag start a file, but not Web Audio. */
window.SaatSurPluck = (function () {
  'use strict';

  const ROOT_HZ = 146.83;
  const JUST_RATIOS = [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8, 2];
  const SECONDS = 2.4;
  const RATE = 22050;
  const DAMPING = 0.4982;
  const VOLUME = 0.5;
  const HEADER_BYTES = 44;
  const LOUDEST = 32767;
  let isAwake = false;

  function renderString(note) {
    const period = Math.round(RATE / (ROOT_HZ * JUST_RATIOS[note]));
    const samples = new Float32Array(Math.round(RATE * SECONDS));
    for (let i = 0; i < samples.length; i += 1) {
      samples[i] = i < period ? Math.random() * 2 - 1 : (samples[i - period] + samples[i - period + 1]) * DAMPING;
    }
    return Array.from(samples, (sample, i) => sample * VOLUME * 0.001 ** (i / samples.length));
  }

  /* One channel, 16 bits. */
  function toWav(samples) {
    const bytes = samples.length * 2;
    const view = new DataView(new ArrayBuffer(HEADER_BYTES + bytes));
    const word = (at, text) => [...text].forEach((letter, i) => view.setUint8(at + i, letter.charCodeAt(0)));
    word(0, 'RIFF');
    view.setUint32(4, HEADER_BYTES - 8 + bytes, true);
    word(8, 'WAVEfmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, RATE, true);
    view.setUint32(28, RATE * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    word(36, 'data');
    view.setUint32(40, bytes, true);
    samples.forEach((sample, i) => view.setInt16(HEADER_BYTES + i * 2, Math.round(sample * LOUDEST), true));
    return view.buffer;
  }

  const voices = JUST_RATIOS.map((_, note) => new Audio(URL.createObjectURL(new Blob([toWav(renderString(note))], { type: 'audio/wav' }))));

  /* iPhones unlock each sound separately, and only while a finger is landing. Call this from the event itself. */
  function wake() {
    if (isAwake) return;
    isAwake = true;
    voices.forEach((voice) => voice.load());
  }

  function pluck(note, delaySeconds = 0) {
    setTimeout(() => {
      const voice = voices[note];
      voice.currentTime = 0;
      /* A browser that is not ready to make sound says no here. The strings still move. */
      voice.play().catch(() => {});
    }, delaySeconds * 1000);
  }

  return { renderString, toWav, wake, pluck };
})();
