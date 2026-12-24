import test from 'node:test';
import assert from 'node:assert/strict';
import stage from '../../public/interactive/shared/stage.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test('createSteps counts each step once and finishes after the last', async () => {
  const taken = [];
  let isDone = false;
  const steps = stage.createSteps({ total: 3, gapMs: 1, settleMs: 1, apply: (index) => taken.push(index), onDone: () => { isDone = true; } });
  steps.take(1);
  steps.take(1);
  steps.take(0);
  assert.deepEqual(taken, [1, 0]);
  assert.equal(steps.isTaken(1), true);
  assert.equal(steps.isTaken(2), false);
  assert.equal(isDone, false);
  steps.take(2);
  await wait(20);
  assert.equal(isDone, true);
});

test('createSteps ignores steps that do not exist', () => {
  const taken = [];
  const steps = stage.createSteps({ total: 2, apply: (index) => taken.push(index), onDone() {} });
  steps.take(-1);
  steps.take(2);
  assert.deepEqual(taken, []);
});

test('createSteps can do the remaining steps by itself, and only finishes once', async () => {
  const taken = [];
  let finished = 0;
  const steps = stage.createSteps({ total: 4, gapMs: 1, settleMs: 1, apply: (index) => taken.push(index), onDone: () => { finished += 1; } });
  steps.take(2);
  steps.finish();
  steps.finish();
  await wait(60);
  assert.deepEqual(taken, [2, 0, 1, 3]);
  assert.equal(finished, 1);
});

test('createProgress stays between 0 and 1 and finishes itself near the end', async () => {
  const seen = [];
  let finished = 0;
  const progress = stage.createProgress({ render: (value) => seen.push(value), autoMs: 10, finishAt: 0.8, onDone: () => { finished += 1; } });
  progress.add(-1);
  assert.equal(progress.value(), 0);
  progress.add(0.5);
  assert.equal(progress.value(), 0.5);
  progress.add(0.4);
  await wait(80);
  assert.equal(progress.value(), 1);
  assert.equal(finished, 1);
  progress.add(-0.5);
  assert.equal(progress.value(), 1);
  assert.ok(seen.every((value) => value >= 0 && value <= 1));
});

test('seeded gives the same numbers for the same words', () => {
  const first = stage.seeded('Tara & Rohan');
  const again = stage.seeded('Tara & Rohan');
  const other = stage.seeded('Nila & Aravind');
  const numbers = [first(), first(), first()];
  assert.deepEqual(numbers, [again(), again(), again()]);
  assert.notDeepEqual(numbers, [other(), other(), other()]);
  assert.ok(numbers.every((n) => n >= 0 && n < 1));
});

test('createProgress finishes by itself when let go past halfway', async () => {
  let finished = 0;
  const progress = stage.createProgress({ render() {}, autoMs: 5, onDone: () => { finished += 1; } });
  progress.add(0.4);
  progress.letGo();
  await new Promise((resolve) => setTimeout(resolve, 80));
  assert.equal(progress.value(), 0.4);
  assert.equal(finished, 0);
  progress.add(0.2);
  progress.letGo();
  await new Promise((resolve) => setTimeout(resolve, 80));
  assert.equal(progress.value(), 1);
  assert.equal(finished, 1);
});
