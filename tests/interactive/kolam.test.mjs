import test from 'node:test';
import assert from 'node:assert/strict';
import kolam from '../../public/interactive/shared/kolam.js';

test('a lone dot is ringed by one closed loop', () => {
  const result = kolam.trace([{ x: 0, y: 0 }], new Set());
  assert.equal(result.length, 1);
  assert.equal(result[0].length, 4);
});

test('two joined dots make a single figure of eight', () => {
  const dots = [{ x: 0, y: 0 }, { x: 1, y: 0 }];
  assert.equal(kolam.trace(dots, new Set()).length, 2);
  assert.equal(kolam.trace(dots, new Set([kolam.edgeKey(dots[0], dots[1])])).length, 1);
});

test('every strand around every dot is drawn exactly once', () => {
  const { dots, edges } = kolam.create('Nila & Aravind', 3);
  const loops = kolam.trace(dots, edges);
  const seen = loops.flat().map(s => `${s.x},${s.y},${s.corner}`);
  assert.equal(seen.length, dots.length * 4);
  assert.equal(new Set(seen).size, seen.length);
});

test('the same names always give the same kolam, and different names differ', () => {
  assert.equal(kolam.create('Nila & Aravind', 3).path, kolam.create('Nila & Aravind', 3).path);
  assert.notEqual(kolam.create('Nila & Aravind', 3).path, kolam.create('Tara & Rohan', 3).path);
});

test('couple kolams are one unbroken line', () => {
  for (const names of ['Nila & Aravind', 'Tara & Rohan', 'A & B', 'Meenakshi & Venkatasubramanian', 'இரா & விகான்']) {
    assert.equal(kolam.create(names, 3).loopCount, 1, names);
  }
  for (let i = 0; i < 300; i += 1) {
    assert.equal(kolam.create(`Name ${i} & Partner ${i * 7}`, 1 + (i % 4)).loopCount, 1, String(i));
  }
});

test('paths are closed and contain no invalid numbers', () => {
  const { path } = kolam.create('x', 2);
  assert.match(path, /^M[-\d.]/);
  assert.match(path, /Z$/);
  assert.doesNotMatch(path, /NaN|undefined/);
});

test('a strip is one line that passes every dot, in either direction', () => {
  for (const isVertical of [false, true]) {
    const { dots, edges, path } = kolam.strip(12, isVertical);
    assert.equal(kolam.trace(dots, edges).length, 1);
    assert.equal(path.match(/M/g).length, 1);
  }
});
