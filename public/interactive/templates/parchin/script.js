(function () {
  'use strict';

  const { start, el, eventBody, runDays } = window.InviteDom;
  const { svg, createSteps, onDrag } = window.InviteStage;
  const { flower, leaf, piece, STONES } = window.ParchinStone;
  const EXIT_MS = 1200;
  const REACH = 34;
  const ARCADE = [-840, -420, 420, 840];
  const WALL = { columns: 15, rows: 25, cell: 20 };
  const EVENT_KINDS = [['lapis', 'amber'], ['carnelian', 'amber'], ['jade', 'lapis'], ['amber', 'carnelian']];

  const stem = (d) => svg('path', { class: 'stem', d });

  /* The panel guests finish: one large lily, two buds, two leaves. The stems and the lily's heart are already in place. */
  function setupSlab(cover) {
    const holder = cover.element.querySelector('[data-slab]');
    const stems = ['M200 240V520', 'M200 440C140 430 100 390 92 340', 'M200 440C260 430 300 390 308 340'].map(stem);
    const parts = [
      ...flower({ x: 200, y: 200, size: 1.75, petals: 8, kinds: ['carnelian', 'amber'] }),
      ...[-34, 0, 34].map((turn) => ({ ...flower({ x: 92, y: 338, size: 0.95, petals: 1, turn, kinds: ['lapis'] })[0] })),
      ...[-34, 0, 34].map((turn) => ({ ...flower({ x: 308, y: 338, size: 0.95, petals: 1, turn, kinds: ['lapis'] })[0] })),
      leaf({ x: 200, y: 500, turn: -58, size: 1.5 }), leaf({ x: 200, y: 500, turn: 58, size: 1.5, flip: -1 })
    ].map((part) => piece(part, true));
    const art = svg('svg', { viewBox: '0 0 400 540', 'aria-hidden': 'true' }, [...stems, svg('circle', { class: 'heart', cx: 200, cy: 200, r: 13 }), ...parts]);
    holder.append(art);
    const steps = createSteps({
      total: parts.length,
      gapMs: 130,
      settleMs: 1100,
      apply: (index) => parts[index].classList.add('is-set'),
      onDone: () => cover.open(EXIT_MS)
    });
    const middles = () => parts.map((part) => {
      const box = part.querySelector('.hollow').getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    });
    let spots = [];
    const reach = ({ x, y }) => spots.forEach((spot, index) => {
      if (Math.hypot(spot.x - x, spot.y - y) < REACH) steps.take(index);
    });
    onDrag(cover.element, {
      start(point) {
        spots = middles();
        reach(point);
      },
      move: reach
    });
    cover.element.querySelector('[data-finish]').addEventListener('click', steps.finish);
  }

  /* A border that grows up both sides of the names and meets over them. */
  function drawHero() {
    const half = (flip) => svg('g', { transform: flip < 0 ? 'translate(400 0) scale(-1 1)' : '' }, [
      stem('M60 790C20 700 70 640 44 560S66 420 40 340S60 170 120 92'),
      ...[[44, 640, -96], [58, 500, 84], [44, 380, -100], [50, 262, 82], [78, 154, -70]].map(([x, y, turn]) => piece(leaf({ x, y, turn, size: 0.62, flip: turn < 0 ? 1 : -1 }))),
      ...flower({ x: 58, y: 716, size: 0.62, petals: 6, kinds: ['lapis', 'amber'] }).map((part) => piece(part)),
      ...flower({ x: 40, y: 446, size: 0.5, petals: 5, kinds: ['carnelian'] }).map((part) => piece(part)),
      ...flower({ x: 46, y: 204, size: 0.5, petals: 5, turn: 20, kinds: ['lapis'] }).map((part) => piece(part)),
      ...flower({ x: 124, y: 90, size: 0.56, petals: 6, turn: 12, kinds: ['amber', 'carnelian'] }).map((part) => piece(part))
    ]);
    const top = flower({ x: 200, y: 98, size: 1, petals: 8, kinds: ['carnelian', 'amber'] }).map((part) => piece(part));
    const arch = svg('g', { id: 'arch' }, [half(1), half(-1), ...top, svg('circle', { cx: 200, cy: 98, r: 7, fill: STONES.lapis[0] })]);
    /* On a wide screen the same arch carries on to both sides, as an arcade. */
    const arcade = ARCADE.map((x) => svg('use', { href: '#arch', x }));
    return svg('svg', { viewBox: '0 0 400 800', preserveAspectRatio: 'xMidYMid meet' }, [arch, ...arcade]);
  }

  /* Set stones are days already behind us. The hollows are the ones still to come. */
  function showWall(days) {
    const { columns, rows, cell } = WALL;
    const total = columns * rows;
    const open = Math.min(days, total);
    const kinds = Object.values(STONES);
    const cells = Array.from({ length: total }, (_, i) => {
      const column = i % columns;
      const row = Math.floor(i / columns);
      const x = (column + 0.5) * cell;
      const y = (row + 0.5) * cell;
      const isSet = i < total - open;
      return svg('path', { d: `M${x} ${y - 9}L${x + 9} ${y}L${x} ${y + 9}L${x - 9} ${y}Z`, fill: isSet ? kinds[(column + row * 2) % 4][0] : '#fff', class: isSet ? '' : 'hollow' });
    });
    document.querySelector('[data-wall]').replaceChildren(svg('svg', { viewBox: `0 0 ${columns * cell} ${rows * cell}` }, cells));
    document.querySelector('[data-wall-label]').textContent = days > 0 ? 'Every hollow is a day. We set one stone each evening.' : 'The last stone is in.';
  }

  function createEvent(event, index, config) {
    const kinds = EVENT_KINDS[index % EVENT_KINDS.length];
    return el('li', { class: 'event', 'data-reveal': true }, [
      el('div', { class: 'event__inlay', 'aria-hidden': 'true' }, [
        svg('svg', { viewBox: '-75 -75 150 150' }, flower({ petals: 8, kinds }).map((part) => piece(part)))
      ]),
      event.localName && el('p', { class: 'event__local', lang: 'hi', text: event.localName }),
      el('h2', { text: event.name }),
      ...eventBody(event, config)
    ]);
  }

  start((ctx) => {
    document.querySelector('[data-hero-inlay]').append(drawHero());
    document.querySelector('[data-events]').append(...ctx.events.map((event, index) => createEvent(event, index, ctx.config)));
    runDays(ctx, ['day', 'days'], ({ days, label }) => {
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label;
      showWall(days);
    });
    setupSlab(ctx.cover);
  });
})();
