(function () {
  'use strict';

  const { start, el, eventBody, runDays } = window.InviteDom;
  const { svg, createSteps, onDrag, seeded } = window.InviteStage;
  const { picture, cut } = window.AzulejoTiles;
  const Core = window.InviteCore;
  const EXIT_MS = 1100;
  const STAGGER_MS = 45;
  const MAX_DIGITS = 4;

  function setupWall(cover) {
    const wall = cover.element.querySelector('[data-wall]');
    const random = seeded('tiler');
    const tiles = cut();
    tiles.forEach((tile, index) => {
      tile.style.setProperty('--turn', `${(1 + Math.floor(random() * 3)) * 90}deg`);
      tile.style.setProperty('--wait', `${index * STAGGER_MS}ms`);
    });
    wall.append(...tiles);
    const steps = createSteps({
      total: tiles.length,
      gapMs: 170,
      settleMs: 1200,
      apply: (index) => tiles[index].classList.add('is-right'),
      onDone: () => cover.open(EXIT_MS)
    });
    const reach = ({ x, y }) => {
      const tile = document.elementFromPoint(x, y)?.closest('.tile');
      if (tile) steps.take(tiles.indexOf(tile));
    };
    onDrag(cover.element, { start: reach, move: reach });
    cover.element.querySelector('[data-finish]').addEventListener('click', steps.finish);
  }

  /* House names in Goa are set on tiles by the door. Each event gets one, numbered with its date. */
  function createEvent(event, config) {
    const date = Core.dateParts(event.start, config.timeZone);
    return el('li', { class: 'event' }, [
      el('p', { class: 'event__number', 'aria-hidden': 'true' }, [el('b', { text: date.day }), el('span', { text: date.monthShort })]),
      el('div', { class: 'event__plate' }, [
        el('h2', { text: event.name }),
        event.localName && el('p', { class: 'event__local', lang: 'kok', text: event.localName }),
        ...eventBody(event, config)
      ])
    ]);
  }

  start((ctx) => {
    document.querySelector('[data-picture]').append(svg('svg', { viewBox: '0 0 300 400' }, picture()));
    document.querySelector('[data-events]').append(...ctx.events.map((event) => createEvent(event, ctx.config)));
    runDays(ctx, ['day', 'days'], ({ days, label }) => {
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label;
      document.querySelector('[data-digits]').replaceChildren(...String(days).slice(0, MAX_DIGITS).split('').map((digit) => el('span', { text: digit })));
    });
    setupWall(ctx.cover);
  });
})();
