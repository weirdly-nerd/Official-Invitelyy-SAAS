/*
 * Generative sikku kolam: a line that weaves around a grid of dots (pulli).
 * Neighbouring dots are either joined (the strands cross between them) or not (the strand turns back).
 * The pattern is seeded from the couple's names, and re-rolled until it is one unbroken line.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Kolam = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* Sides run anticlockwise: 0 right, 1 up, 2 left, 3 down. Corner k lies between side k and side k + 1. */
  const SIDES = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];
  const TIP = 0.5;
  const TURN_RADIUS = 0.35;
  const CURVE = 0.2;
  const MAX_TRIES = 400;
  const JOIN_CHANCE = 0.68;
  const DIAGONAL = Math.SQRT1_2;
  /* Distance between dots in the drawn path. Browsers measure path length too coarsely at tiny scales. */
  const SPACING = 100;

  const mod4 = (n) => ((n % 4) + 4) % 4;
  const dotKey = (dot) => `${dot.x},${dot.y}`;
  const edgeKey = (a, b) => [dotKey(a), dotKey(b)].sort().join('|');
  const step = (dot, side) => ({ x: dot.x + SIDES[side].x, y: dot.y + SIDES[side].y });
  const isJoined = (edges, dot, side) => edges.has(edgeKey(dot, step(dot, side)));

  function hashText(text) {
    return Array.from(text).reduce((hash, char) => Math.imul(hash ^ char.codePointAt(0), 16777619) >>> 0, 2166136261);
  }

  function createRandom(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), state | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function diamond(size) {
    const span = Array.from({ length: size * 2 + 1 }, (_, i) => i - size);
    return span.flatMap((y) => span.filter((x) => Math.abs(x) + Math.abs(y) <= size).map((x) => ({ x, y })));
  }

  function allEdges(dots) {
    const known = new Set(dots.map(dotKey));
    return dots.flatMap((dot) => [0, 1].map((side) => [dot, step(dot, side)]))
      .filter(([, next]) => known.has(dotKey(next)));
  }

  const rotate = ({ x, y }) => ({ x: -y, y: x });

  function randomEdges(dots, random) {
    const decided = new Map();
    for (const [a, b] of allEdges(dots)) {
      if (decided.has(edgeKey(a, b))) continue;
      const joined = random() < JOIN_CHANCE;
      let pair = [a, b];
      for (let turn = 0; turn < 4; turn += 1) {
        decided.set(edgeKey(pair[0], pair[1]), joined);
        pair = pair.map(rotate);
      }
    }
    return new Set([...decided].filter(([, joined]) => joined).map(([key]) => key));
  }

  /* Follows each strand until it closes. Crossing a joined side reverses the direction of travel. */
  function trace(dots, edges) {
    const seen = new Set();
    const idOf = (s) => `${s.x},${s.y},${s.corner}`;
    const loops = [];
    for (const dot of dots) {
      for (let corner = 0; corner < 4; corner += 1) {
        let strand = { ...dot, corner, forward: true };
        const loop = [];
        while (!seen.has(idOf(strand))) {
          seen.add(idOf(strand));
          loop.push(strand);
          strand = nextStrand(strand, edges);
        }
        if (loop.length > 0) loops.push(loop);
      }
    }
    return loops;
  }

  function nextStrand({ x, y, corner, forward }, edges) {
    const side = forward ? mod4(corner + 1) : corner;
    if (!isJoined(edges, { x, y }, side)) {
      return { x, y, corner: mod4(corner + (forward ? 1 : -1)), forward };
    }
    const next = step({ x, y }, side);
    return { ...next, corner: mod4(side + (forward ? 1 : 2)), forward: !forward };
  }

  function sidePoint(side, joined) {
    const reach = joined ? TIP : TURN_RADIUS;
    return { x: SIDES[side].x * reach, y: SIDES[side].y * reach };
  }

  function tangent(side, joined, isLeaving) {
    const out = SIDES[side];
    const around = { x: -out.y, y: out.x };
    if (!joined) return around;
    const sign = isLeaving ? -1 : 1;
    return { x: (sign * out.x + around.x) * DIAGONAL, y: (sign * out.y + around.y) * DIAGONAL };
  }

  function strandCurve(strand, edges) {
    const sideA = strand.corner;
    const sideB = mod4(strand.corner + 1);
    const joinedA = isJoined(edges, strand, sideA);
    const joinedB = isJoined(edges, strand, sideB);
    const start = sidePoint(sideA, joinedA);
    const end = sidePoint(sideB, joinedB);
    const leave = tangent(sideA, joinedA, true);
    const arrive = tangent(sideB, joinedB, false);
    const points = [
      start,
      { x: start.x + leave.x * CURVE, y: start.y + leave.y * CURVE },
      { x: end.x - arrive.x * CURVE, y: end.y - arrive.y * CURVE },
      end
    ].map((p) => ({ x: p.x + strand.x, y: p.y + strand.y }));
    return strand.forward ? points : points.reverse();
  }

  const round = (n) => Number((n * SPACING).toFixed(1));
  const pair = (p) => `${round(p.x)} ${round(p.y)}`;

  function loopPath(loop, edges) {
    const curves = loop.map((strand) => strandCurve(strand, edges));
    return `M${pair(curves[0][0])}${curves.map((c) => `C${pair(c[1])} ${pair(c[2])} ${pair(c[3])}`).join('')}Z`;
  }

  function findSingleLoop(dots, random) {
    let best = null;
    for (let attempt = 0; attempt < MAX_TRIES; attempt += 1) {
      const edges = randomEdges(dots, random);
      const count = trace(dots, edges).length;
      if (!best || count < best.count) best = { edges, count };
      if (count === 1) break;
    }
    return best.edges;
  }

  function create(seedText, size) {
    const dots = diamond(size);
    const edges = findSingleLoop(dots, createRandom(hashText(seedText)));
    const loops = trace(dots, edges);
    return {
      dots,
      edges,
      loopCount: loops.length,
      size,
      path: loops.map((loop) => loopPath(loop, edges)).join('')
    };
  }

  /* A single row of joined dots, for borders and dividers. The line runs out and back as a braid. */
  function strip(length, isVertical) {
    const dots = Array.from({ length }, (_, i) => (isVertical ? { x: 0, y: i } : { x: i, y: 0 }));
    const edges = new Set(allEdges(dots).map(([a, b]) => edgeKey(a, b)));
    return { dots, edges, path: trace(dots, edges).map((loop) => loopPath(loop, edges)).join('') };
  }

  return { create, strip, trace, edgeKey, SPACING };
});
