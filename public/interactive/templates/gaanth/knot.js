/* A reef knot made of two threads. tightness runs from 0 (two loose loops) to 1 (pulled fast). */
window.GaanthKnot = (function () {
  'use strict';

  const { svg } = window.InviteStage;
  const FAR = 2400;
  const LOOSE = { reach: 122, outer: 96, inner: 34, ends: 74 };
  const TIGHT = { reach: 46, outer: 32, inner: 4, ends: 8 };
  const THICK = 11;
  const GAP = 8;
  const DASH = 9;
  const OVER_FROM = 0.74;
  const OVER_TO = 0.4;
  const SAMPLES = 24;

  const between = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const write = ({ x, y }) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  const curveTo = ([, ...points]) => `C${points.map(write).join(' ')}`;

  /* Cuts one curve into the parts before and after t. */
  function split([a, b, c, d], t) {
    const [ab, bc, cd] = [between(a, b, t), between(b, c, t), between(c, d, t)];
    const [abc, bcd] = [between(ab, bc, t), between(bc, cd, t)];
    const middle = between(abc, bcd, t);
    return [[a, ab, abc, middle], [middle, bcd, cd, d]];
  }

  function lengthOf(curve) {
    const points = Array.from({ length: SAMPLES + 1 }, (_, i) => split(curve, i / SAMPLES)[0][3]);
    return points.slice(1).reduce((sum, point, i) => sum + Math.hypot(point.x - points[i].x, point.y - points[i].y), 0);
  }

  /* One thread: in from the left, round a loop, and back out to the left. side -1 mirrors it. */
  function threadCurves(tightness, side) {
    const at = (key) => LOOSE[key] + (TIGHT[key] - LOOSE[key]) * tightness;
    const [reach, outer, inner, ends] = ['reach', 'outer', 'inner', 'ends'].map(at);
    const middle = (outer * 2 + inner) / 3;
    const p = (x, y) => ({ x: x * side, y });
    return [
      [p(-reach * 1.9, -ends), p(-reach * 1.2, -ends), p(-reach * 0.8, -inner), p(0, -middle)],
      [p(0, -middle), p(reach * 0.4, -outer), p(reach, -outer), p(reach, 0)],
      [p(reach, 0), p(reach, outer), p(reach * 0.4, outer), p(0, middle)],
      [p(0, middle), p(-reach * 0.8, inner), p(-reach * 1.2, ends), p(-reach * 1.9, ends)]
    ];
  }

  function wholeThread(curves, side) {
    const [first, last] = [curves[0][0], curves[3][3]];
    return `M${-FAR * side} ${first.y}L${write(first)}${curves.map(curveTo).join('')}L${-FAR * side} ${last.y}`;
  }

  /* The stretch of the first thread that passes over the second: the top crossing and round its own loop. */
  function overThread([comingIn, top, bottom]) {
    const [before, after] = split(comingIn, OVER_FROM);
    const [round] = split(bottom, OVER_TO);
    const lead = FAR + before[0].x + lengthOf(before);
    return { d: `M${write(after[0])}${[after, top, round].map(curveTo).join('')}`, dashOffset: lead % DASH };
  }

  function strand(name) {
    return svg('g', { class: `strand strand--${name}` }, [
      svg('path', { class: 'strand__gap', 'stroke-width': THICK + GAP }),
      svg('path', { class: 'strand__thread', 'stroke-width': THICK }),
      svg('path', { class: 'strand__twist', 'stroke-width': THICK * 0.7 })
    ]);
  }

  const draw = (group, d) => group.querySelectorAll('path').forEach((path) => path.setAttribute('d', d));

  /* The first thread is drawn again on top wherever it should pass over the second. */
  function create(tightness) {
    const [first, second, over] = [strand('first'), strand('second'), strand('first')];
    const art = svg('svg', { class: 'knot__art', viewBox: '-170 -130 340 260' }, [first, second, over]);
    const pull = (value) => {
      const curves = threadCurves(value, 1);
      const { d, dashOffset } = overThread(curves);
      draw(first, wholeThread(curves, 1));
      draw(second, wholeThread(threadCurves(value, -1), -1));
      draw(over, d);
      over.querySelector('.strand__twist').setAttribute('stroke-dashoffset', dashOffset.toFixed(2));
    };
    pull(tightness);
    return { art, pull };
  }

  return { create };
})();
