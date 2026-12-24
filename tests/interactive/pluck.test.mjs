import test from 'node:test';
import assert from 'node:assert/strict';

const made = [];
globalThis.window = {};
globalThis.Audio = class {
  constructor(src) {
    Object.assign(this, { src, currentTime: 5, loads: 0, plays: 0 });
    made.push(this);
  }
  load() { this.loads += 1; }
  play() { this.plays += 1; return Promise.reject(new Error('not allowed yet')); }
};
await import('../../public/interactive/templates/saat-sur/pluck.js');
const { renderString, toWav, wake, pluck } = globalThis.window.SaatSurPluck;

test('a string starts loud, stays in range and dies away', () => {
  const samples = renderString(0);
  const loudest = (part) => Math.max(...part.map(Math.abs));
  assert.ok(loudest(samples) <= 1);
  assert.ok(loudest(samples.slice(0, 500)) > 0.2);
  assert.ok(loudest(samples.slice(-500)) < 0.02);
});

test('toWav writes a file browsers can read', () => {
  const view = new DataView(toWav([0, 1, -1]));
  const word = (at) => String.fromCharCode(...[0, 1, 2, 3].map((i) => view.getUint8(at + i)));
  assert.deepEqual([word(0), word(8), word(36)], ['RIFF', 'WAVE', 'data']);
  assert.equal(view.getUint32(4, true), view.byteLength - 8);
  assert.equal(view.getUint32(40, true), 6);
  assert.deepEqual([44, 46, 48].map((at) => view.getInt16(at, true)), [0, 32767, -32767]);
});

test('every string is unlocked once, by the first touch', () => {
  wake();
  wake();
  assert.equal(made.length, 8);
  assert.ok(made.every((voice) => voice.loads === 1));
});

test('plucking starts the string again from the beginning, and a refusal is harmless', async () => {
  pluck(2);
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(made[2].plays, 1);
  assert.equal(made[2].currentTime, 0);
});
