(function () {
  'use strict';

  const { start, el, eventBody, runDays } = window.InviteDom;
  const { svg, createProgress, onDrag, clamp } = window.InviteStage;
  const { create } = window.GaanthKnot;
  const DRAG_TO_TIE = 1.15;
  const AUTO_TIE_MS = 1900;
  const EXIT_MS = 900;
  const SPOOL = { height: 300, width: 170, maxTurns: 365 };

  function setupKnot(cover) {
    const { art, pull } = create(0);
    cover.element.querySelector('[data-knot]').append(art);
    const tie = createProgress({ autoMs: AUTO_TIE_MS, finishAt: 0.85, render: pull, onDone: () => cover.open(EXIT_MS) });
    onDrag(cover.element, { move: ({ dx }) => tie.add(Math.abs(dx) / (window.innerWidth * DRAG_TO_TIE)), end: tie.letGo });
    cover.element.querySelector('[data-finish]').addEventListener('click', tie.finish);
  }

  /* A spool holding one turn of thread for each day left. */
  function showSpool(days) {
    const { height, width, maxTurns } = SPOOL;
    const turns = Math.min(days, maxTurns);
    const step = clamp(height / Math.max(turns, 1), 0.8, 7);
    const wound = Array.from({ length: turns }, (_, i) => {
      const y = height - (i + 0.5) * step;
      return svg('path', { class: i % 2 ? 'spool__second' : 'spool__first', d: `M0 ${y}Q${width / 2} ${y + 9} ${width} ${y - 3}`, 'stroke-width': Math.max(1.1, step * 0.82) });
    });
    const tail = svg('path', { class: 'spool__first', d: `M${width} ${height - turns * step}C${width + 60} ${height - turns * step + 60} ${width + 30} ${height + 60} 700 ${height + 26}`, 'stroke-width': 3 });
    document.querySelector('[data-spool]').replaceChildren(svg('svg', { viewBox: `-30 -26 ${width + 60} ${height + 62}` }, [
      svg('rect', { class: 'spool__core', x: 14, y: 0, width: width - 28, height }),
      ...wound, turns > 0 && tail,
      svg('rect', { class: 'spool__end', x: -22, y: -22, width: width + 44, height: 20, rx: 6 }),
      svg('rect', { class: 'spool__end', x: -22, y: height + 8, width: width + 44, height: 20, rx: 6 })
    ]));
  }

  function createEvent(event, config) {
    return el('li', { class: 'event' }, [
      el('div', { class: 'event__knot', 'aria-hidden': 'true' }, [create(1).art]),
      el('h2', { text: event.name }),
      event.localName && el('p', { class: 'event__local', text: event.localName }),
      ...eventBody(event, config)
    ]);
  }

  start((ctx) => {
    document.querySelector('.hero [data-knot]').append(create(1).art);
    document.querySelector('[data-events]').append(...ctx.events.map((event) => createEvent(event, ctx.config)));
    runDays(ctx, ['day', 'days'], ({ days, label }) => {
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label;
      showSpool(days);
    });
    setupKnot(ctx.cover);
  });
})();
