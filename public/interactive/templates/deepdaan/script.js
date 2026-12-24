(function () {
  'use strict';

  const { start, el, eventBody, runDays } = window.InviteDom;
  const { createProgress, onDrag, fitCanvas, animate, seeded, clamp } = window.InviteStage;
  const { drawScene, drawLamp } = window.DeepdaanRiver;
  const Core = window.InviteCore;
  const HORIZON = 0.42;
  const DRAG_SPAN = 0.55;
  const AUTO_FLOAT_MS = 3000;
  const EXIT_MS = 1200;
  const HERO_LAMPS = 16;
  const MAX_LAMPS = 365;
  const DRIFT = 0.006;

  function setupCover(cover) {
    const canvas = cover.element.querySelector('[data-river]');
    const state = { time: 0, floated: 0, x: 0.5 };
    const others = [{ x: 0.18, depth: 0.12, phase: 1 }, { x: 0.7, depth: 0.2, phase: 2 }, { x: 0.86, depth: 0.09, phase: 3 }, { x: 0.42, depth: 0.06, phase: 4 }];
    const redraw = fitCanvas(canvas, (context, width, height) => {
      const depth = 0.72 - state.floated * 0.56;
      const mine = { x: state.x + Math.sin(state.floated * 5) * 0.09, depth };
      drawScene(context, width, height, { time: state.time, horizonAt: HORIZON, lamps: [...others, mine] });
    });
    const float = createProgress({
      autoMs: AUTO_FLOAT_MS,
      finishAt: 0.6,
      onDone: () => cover.open(EXIT_MS),
      render(value) {
        state.floated = value;
        redraw();
      }
    });
    onDrag(cover.element, {
      move({ dx, dy }) {
        state.x = clamp(state.x + (dx / window.innerWidth) * 0.6, 0.15, 0.85);
        float.add(-dy / (window.innerHeight * DRAG_SPAN));
      },
      end: float.letGo
    });
    animate(canvas, (time) => {
      state.time = time;
      redraw();
    });
    cover.element.querySelector('[data-finish]').addEventListener('click', float.finish);
  }

  function setupHero(names) {
    const canvas = document.querySelector('.hero [data-river]');
    const random = seeded(names);
    const lamps = Array.from({ length: HERO_LAMPS }, (_, i) => ({ x: random(), depth: 0.05 + (i / HERO_LAMPS) * 0.72, phase: random() * 6 }));
    const state = { time: 0 };
    const redraw = fitCanvas(canvas, (context, width, height) => {
      const drifted = lamps.map((lamp) => ({ ...lamp, x: ((lamp.x + state.time * DRIFT * (0.5 + lamp.depth) + 0.15) % 1.3) - 0.15 }));
      drawScene(context, width, height, { time: state.time, horizonAt: 0.5, lamps: drifted });
    });
    animate(canvas, (time) => {
      state.time = time;
      redraw();
    });
  }

  /* One lamp on the water for every night left. */
  function setupLamps() {
    const canvas = document.querySelector('[data-lamps]');
    const state = { count: 0 };
    const redraw = fitCanvas(canvas, (context, width, height) => {
      const random = seeded('lamps');
      const size = clamp(Math.sqrt((width * height) / Math.max(state.count, 1)) * 1.9, 26, 110);
      const spots = Array.from({ length: state.count }, () => ({ x: size * 0.3 + random() * (width - size * 0.6), y: size * 0.5 + random() * (height - size) }));
      spots.sort((a, b) => a.y - b.y).forEach(({ x, y }) => drawLamp(context, x, y, size));
    });
    return (days) => {
      state.count = Math.min(days, MAX_LAMPS);
      document.querySelector('[data-lamps-label]').textContent = days > 0 ? 'One lamp for each of them. We counted twice.' : 'Tonight every lamp is lit.';
      redraw();
    };
  }

  function createEvent(event, index, config) {
    const date = Core.dateParts(event.start, config.timeZone);
    const step = el('li', { class: 'event' }, [
      el('div', { class: 'event__top', 'aria-hidden': 'true' }),
      el('div', { class: 'event__face' }, [
        el('p', { class: 'event__day', 'aria-hidden': 'true' }, [el('b', { text: date.day }), ` ${date.monthShort}`]),
        el('div', {}, [
          event.localName && el('p', { class: 'event__local', lang: 'hi', text: event.localName }),
          el('h2', { text: event.name }),
          ...eventBody(event, config)
        ])
      ])
    ]);
    step.style.setProperty('--step', index);
    return step;
  }

  start((ctx) => {
    setupHero(Core.coupleNames(ctx.config));
    document.querySelector('[data-events]').append(...ctx.events.map((event, index) => createEvent(event, index, ctx.config)));
    const showLamps = setupLamps();
    runDays(ctx, ['night', 'nights'], ({ days, label }) => {
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label;
      showLamps(days);
    });
    setupCover(ctx.cover);
  });
})();
