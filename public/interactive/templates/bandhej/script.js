(function () {
  'use strict';

  const { start, el, eventBody, runDays } = window.InviteDom;
  const { svg, createSteps, onDrag, fitCanvas, animate, clamp, seeded, isReduced } = window.InviteStage;
  const { sample, dot } = window.BandhejDots;
  const Core = window.InviteCore;
  const RED = '#a80f2b';
  const YELLOW = '#ffcb2e';
  const WHITE = '#fff4e0';
  const KNOTS = [[0.26, 0.13], [0.74, 0.2], [0.47, 0.34], [0.18, 0.47], [0.82, 0.48], [0.5, 0.6], [0.22, 0.72], [0.8, 0.73]];
  const PANELS = ['green', 'yellow', 'red', 'indigo'];
  const UNTIE_SECONDS = 0.8;
  const EXIT_MS = 1000;
  const NAME_ROWS = 23;
  const DAY_ROWS = 15;
  const RING_DAYS = [12, 18, 24, 30, 36, 42, 48, 54, 60, 66];

  /* Tied: a puckered peak wound with thread. */
  function drawKnot(context, x, y, size, tied) {
    if (tied <= 0) return;
    context.save();
    context.translate(x, y);
    const shade = context.createRadialGradient(0, 0, 0, 0, 0, size);
    shade.addColorStop(0, `rgba(60,0,14,${0.75 * tied})`);
    shade.addColorStop(1, 'rgba(60,0,14,0)');
    context.fillStyle = shade;
    context.fillRect(-size, -size, size * 2, size * 2);
    const random = seeded(`${x}`);
    context.lineCap = 'round';
    Array.from({ length: 22 }, (_, i) => {
      const angle = (i / 22) * Math.PI * 2 + random() * 0.2;
      const long = size * (0.55 + random() * 0.4) * tied;
      context.strokeStyle = i % 2 ? `rgba(255,120,120,${0.35 * tied})` : `rgba(50,0,10,${0.55 * tied})`;
      context.lineWidth = 2.4;
      context.beginPath();
      context.moveTo(Math.cos(angle) * size * 0.14, Math.sin(angle) * size * 0.14);
      context.lineTo(Math.cos(angle + 0.12) * long, Math.sin(angle + 0.12) * long);
      context.stroke();
    });
    context.scale(tied, tied);
    context.fillStyle = '#d42544';
    context.beginPath();
    context.arc(0, 0, size * 0.24, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = WHITE;
    context.lineWidth = size * 0.045;
    [0.26, 0.2, 0.14].forEach((radius) => {
      context.beginPath();
      context.ellipse(0, 0, size * radius, size * radius * 0.8, 0.5, 0, Math.PI * 2);
      context.stroke();
    });
    context.restore();
  }

  /* Untied: rings of dots, spreading out. */
  function drawBurst(context, x, y, size, open) {
    if (open <= 0) return;
    [1, 8, 14, 20, 26].forEach((count, ring) => {
      const shown = clamp(open * 1.7 - ring * 0.16);
      if (shown <= 0) return;
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + ring * 0.2;
        const away = ring * size * 0.235 * (0.7 + shown * 0.3);
        dot(context, x + Math.cos(angle) * away, y + Math.sin(angle) * away, size * 0.052 * shown + 0.01, ring % 2 ? WHITE : YELLOW, RED);
      });
    });
  }

  function setupCloth(cover) {
    const canvas = cover.element.querySelector('[data-cloth]');
    const untiedAt = KNOTS.map(() => null);
    const state = { time: 0 };
    const at = ([x, y]) => ({ x: x * window.innerWidth, y: y * window.innerHeight });
    const knotSize = () => Math.min(window.innerWidth * 0.2, window.innerHeight * 0.13, 150);
    const redraw = fitCanvas(canvas, (context, width, height) => {
      const fold = context.createLinearGradient(0, 0, width, height * 0.3);
      ['#a80f2b', '#c21633', '#9a0c26', '#bd1430', '#a80f2b'].forEach((tone, i) => fold.addColorStop(i / 4, tone));
      context.fillStyle = fold;
      context.fillRect(0, 0, width, height);
      KNOTS.forEach((knot, index) => {
        const { x, y } = at(knot);
        const open = untiedAt[index] === null ? 0 : isReduced ? 1 : clamp((state.time - untiedAt[index]) / UNTIE_SECONDS);
        drawBurst(context, x, y, knotSize(), open);
        drawKnot(context, x, y, knotSize(), 1 - clamp(open * 2.4));
      });
    });
    const steps = createSteps({
      total: KNOTS.length,
      gapMs: 210,
      settleMs: 1200,
      apply(index) {
        untiedAt[index] = performance.now() / 1000;
        redraw();
      },
      onDone: () => cover.open(EXIT_MS)
    });
    const reach = ({ x, y }) => KNOTS.forEach((knot, index) => {
      const spot = at(knot);
      if (Math.hypot(spot.x - x, spot.y - y) < knotSize() * 0.75) steps.take(index);
    });
    onDrag(cover.element, { start: reach, move: reach });
    animate(canvas, (time) => {
      state.time = time;
      redraw();
    });
    cover.element.querySelector('[data-finish]').addEventListener('click', steps.finish);
  }

  function drawWord(canvas, text, rows, colours, middle) {
    const word = sample(text, rows);
    canvas.style.aspectRatio = `${word.width} / ${word.height}`;
    fitCanvas(canvas, (context, width) => {
      const scale = width / word.width;
      word.dots.forEach(({ x, y }, i) => dot(context, x * scale, y * scale, word.step * scale * 0.46, colours[i % colours.length], middle));
    });
  }

  function createEvent(event, index, config) {
    const date = Core.dateParts(event.start, config.timeZone);
    const panel = PANELS[index % PANELS.length];
    const day = el('canvas', { class: 'event__day', 'aria-hidden': 'true' });
    const node = el('li', { class: `event event--${panel}` }, [
      day,
      el('div', {}, [
        el('h2', {}, [event.name, event.localName && el('span', { lang: 'hi', text: event.localName })]),
        ...eventBody(event, config)
      ])
    ]);
    return { node, draw: () => drawWord(day, date.day, DAY_ROWS, panel === 'yellow' ? [RED] : [YELLOW, WHITE], getComputedStyle(node).backgroundColor) };
  }

  function showRing(days) {
    let left = days;
    const rings = RING_DAYS.flatMap((count, ring) => {
      const filled = Math.min(count, Math.max(0, left));
      left -= count;
      return Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
        const away = 34 + ring * 17;
        return svg('circle', { cx: Math.cos(angle) * away, cy: Math.sin(angle) * away, r: i < filled ? 6 : 2, fill: i < filled ? (ring % 2 ? '#fff4e0' : '#ffcb2e') : '#ffffff55' });
      });
    });
    document.querySelector('[data-ring]').replaceChildren(svg('svg', { viewBox: '-196 -196 392 392' }, rings));
  }

  async function setup(ctx) {
    const { config, events } = ctx;
    const items = events.map((event, index) => createEvent(event, index, config));
    document.querySelector('[data-events]').append(...items.map(({ node }) => node));
    runDays(ctx, ['day', 'days'], ({ days, label }) => {
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label;
      showRing(days);
    });
    setupCloth(ctx.cover);
    /* The dots copy the shape of the letters, so the font has to be here first. */
    await document.fonts.load('600 100px Hind').catch(() => []);
    drawWord(document.querySelector('[data-name=first]'), config.couple.first, NAME_ROWS, [YELLOW], RED);
    drawWord(document.querySelector('[data-name=second]'), config.couple.second, NAME_ROWS, [WHITE], RED);
    items.forEach(({ draw }) => draw());
  }

  start(setup);
})();
