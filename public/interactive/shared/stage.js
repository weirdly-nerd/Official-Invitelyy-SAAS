/* Building blocks for openings: dragging, step-by-step actions, canvas drawing and SVG. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(globalThis);
  else root.InviteStage = factory(root);
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const MAX_PIXEL_RATIO = 2;
  const isReduced = Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const nextFrame = root.requestAnimationFrame?.bind(root) || ((run) => setTimeout(() => run(performance.now()), 16));
  const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

  /* A small repeatable random source, so the same names always give the same drawing. */
  function seeded(text) {
    let state = Array.from(String(text)).reduce((hash, char) => Math.imul(hash ^ char.codePointAt(0), 16777619), 2166136261) >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let mixed = Math.imul(state ^ (state >>> 15), state | 1);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* One continuous action, from 0 to 1. It completes itself once the guest is nearly there. */
  const HALFWAY = 0.5;

  function createProgress({ render, autoMs, finishAt = 0.9, onDone }) {
    let current = 0;
    let isFinishing = false;
    const set = (value) => {
      current = clamp(value);
      render(current);
    };
    const finish = () => {
      if (isFinishing) return;
      isFinishing = true;
      if (isReduced) {
        set(1);
        onDone();
        return;
      }
      const from = current;
      const duration = autoMs * (1 - from) + 1;
      const began = performance.now();
      const frame = (now) => {
        const t = clamp((now - began) / duration);
        set(from + (1 - from) * easeInOut(t));
        if (t < 1) nextFrame(frame);
        else onDone();
      };
      nextFrame(frame);
    };
    set(0);
    return {
      value: () => current,
      finish,
      add(amount) {
        if (isFinishing) return;
        set(current + amount);
        if (current >= finishAt) finish();
      },
      /* Past halfway the guest has got the idea, so lifting the finger finishes it. */
      letGo() {
        if (current >= HALFWAY) finish();
      }
    };
  }

  /* Several separate actions, in any order. finish() does whichever are left, one after another. */
  function createSteps({ total, apply, onDone, gapMs = 260, settleMs = 500 }) {
    const taken = new Set();
    let isAuto = false;
    const take = (index) => {
      if (index < 0 || index >= total || taken.has(index)) return;
      taken.add(index);
      apply(index, taken.size);
      if (taken.size === total) setTimeout(onDone, isReduced ? 0 : settleMs);
    };
    const takeNext = () => {
      const next = Array.from({ length: total }, (_, index) => index).find((index) => !taken.has(index));
      if (next === undefined) return;
      take(next);
      setTimeout(takeNext, isReduced ? 0 : gapMs);
    };
    return {
      take,
      isTaken: (index) => taken.has(index),
      finish() {
        if (isAuto) return;
        isAuto = true;
        takeNext();
      }
    };
  }

  function onDrag(stage, { start, move, end }) {
    let last = null;
    stage.addEventListener('pointerdown', (event) => {
      if (event.target.closest('button, a')) return;
      stage.setPointerCapture(event.pointerId);
      last = { x: event.clientX, y: event.clientY };
      start?.(last);
    });
    stage.addEventListener('pointermove', (event) => {
      if (!last) return;
      const next = { x: event.clientX, y: event.clientY };
      const change = { ...next, dx: next.x - last.x, dy: next.y - last.y, from: last };
      last = next;
      move?.(change);
    });
    const letGo = () => {
      if (!last) return;
      last = null;
      end?.();
    };
    stage.addEventListener('pointerup', letGo);
    stage.addEventListener('pointercancel', letGo);
  }

  function svg(tag, attributes = {}, children = []) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
    node.append(...children.filter(Boolean));
    return node;
  }

  /* Keeps a canvas sharp and matched to its box. draw(context, width, height) runs on every change of size. */
  function fitCanvas(canvas, draw) {
    const context = canvas.getContext('2d');
    const redraw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(root.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      const pixels = { width: Math.round(width * ratio), height: Math.round(height * ratio) };
      if (canvas.width !== pixels.width || canvas.height !== pixels.height) Object.assign(canvas, pixels);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      draw(context, width, height);
    };
    new ResizeObserver(redraw).observe(canvas);
    redraw();
    return redraw;
  }

  /* Calls frame(seconds) while the node is on screen. With reduced motion it draws a single still frame. */
  function animate(node, frame) {
    if (isReduced) {
      frame(0);
      return;
    }
    let isVisible = false;
    const loop = (now) => {
      if (!isVisible || !node.isConnected) return;
      frame(now / 1000);
      nextFrame(loop);
    };
    new IntersectionObserver((entries) => {
      const wasVisible = isVisible;
      isVisible = entries[entries.length - 1].isIntersecting;
      if (isVisible && !wasVisible) nextFrame(loop);
    }).observe(node);
  }

  return { isReduced, clamp, easeInOut, seeded, createProgress, createSteps, onDrag, svg, fitCanvas, animate };
});
