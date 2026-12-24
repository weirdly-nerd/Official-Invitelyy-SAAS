(function () {
  'use strict';

  const { start, el, eventBody, runDays } = window.InviteDom;
  const { svg, createSteps, onDrag, seeded } = window.InviteStage;
  const { points, arundhati, star, glow, dust, VASHISTHA } = window.ArundhatiStars;
  const REACH = 46;
  const EXIT_MS = 1100;
  const MAX_TRAILS = 366;
  const FIELD = { x: -500, y: -500, width: 1000, height: 1000 };

  const line = (a, b, className = 'join') => svg('path', { class: className, d: `M${a.x} ${a.y}L${b.x} ${b.y}`, pathLength: 1 });

  function setupSky(cover) {
    const holder = cover.element.querySelector('[data-sky]');
    const stars = points.map((point) => star(point, 3.2 + point.bright * 3.4, 'cover-glow'));
    const joins = points.slice(1).map((point, i) => line(points[i], point));
    const lid = line(points[3], points[0]);
    const lead = svg('path', { class: 'lead' });
    const labels = points.map((point, i) => svg('text', { class: 'name', x: point.x + (i === VASHISTHA ? 18 : 16), y: point.y + 6 }, [point.name]));
    const companion = svg('g', { class: 'companion' }, [star(arundhati, 3.6, 'cover-glow'), svg('text', { class: 'name name--her', x: arundhati.x - 12, y: arundhati.y - 8, 'text-anchor': 'end' }, [arundhati.name])]);
    const art = svg('svg', { viewBox: '-190 -312 380 676', 'aria-hidden': 'true' }, [
      svg('defs', {}, [glow('cover-glow')]), ...dust(230, FIELD, 'field'), ...joins, lid, lead, ...stars, ...labels, companion
    ]);
    holder.append(art);

    let next = 0;
    const showNext = () => stars.forEach((node, i) => node.classList.toggle('is-next', i === next));
    const steps = createSteps({
      total: points.length,
      gapMs: 330,
      settleMs: 2100,
      apply(index) {
        next = index + 1;
        stars[index].classList.add('is-found');
        labels[index].classList.add('is-found');
        if (index > 0) joins[index - 1].classList.add('is-drawn');
        if (index === 3) lid.classList.add('is-drawn');
        if (index === points.length - 1) companion.classList.add('is-found');
        lead.removeAttribute('d');
        showNext();
      },
      onDone: () => cover.open(EXIT_MS)
    });
    showNext();

    const toSky = ({ x, y }) => {
      const spot = new DOMPoint(x, y).matrixTransform(art.getScreenCTM().inverse());
      return { x: spot.x, y: spot.y };
    };
    const reach = (point) => {
      if (next >= points.length) return;
      const finger = toSky(point);
      const target = points[next];
      if (Math.hypot(target.x - finger.x, target.y - finger.y) < REACH) steps.take(next);
      else if (next > 0) lead.setAttribute('d', `M${points[next - 1].x} ${points[next - 1].y}L${finger.x} ${finger.y}`);
    };
    onDrag(cover.element, { start: reach, move: reach, end: () => lead.removeAttribute('d') });
    cover.element.querySelector('[data-finish]').addEventListener('click', steps.finish);
  }

  function drawHero() {
    const circles = Array.from({ length: 9 }, (_, i) => svg('circle', { class: 'grid', cx: -820, cy: 40, r: 560 + i * 90 }));
    const hours = Array.from({ length: 12 }, (_, i) => {
      const angle = (-40 + i * 8) * (Math.PI / 180);
      return svg('path', { class: 'grid', d: `M${-820 + Math.cos(angle) * 480} ${40 + Math.sin(angle) * 480}L${-820 + Math.cos(angle) * 1400} ${40 + Math.sin(angle) * 1400}` });
    });
    const joins = points.slice(1).map((point, i) => line(points[i], point, 'join is-drawn'));
    return svg('svg', { viewBox: '-310 -340 620 1180', preserveAspectRatio: 'xMidYMin slice' }, [
      svg('defs', {}, [glow('hero-glow')]), ...circles, ...hours, ...dust(320, { x: -600, y: -500, width: 1200, height: 1200 }, 'hero'),
      ...joins, line(points[3], points[0], 'join is-drawn'),
      ...points.map((point) => star(point, 3.2 + point.bright * 3.4, 'hero-glow')), star(arundhati, 3.6, 'hero-glow')
    ]);
  }

  function drawPair() {
    return svg('svg', { viewBox: '-150 -110 300 220' }, [
      svg('defs', {}, [glow('pair-glow')]), ...dust(40, { x: -150, y: -110, width: 300, height: 220 }, 'pair'),
      star({ x: 34, y: 18 }, 17, 'pair-glow'), star({ x: -46, y: -24 }, 11, 'pair-glow'),
      svg('text', { class: 'name is-found', x: 66, y: 62 }, ['Vashistha']), svg('text', { class: 'name name--her is-found', x: -72, y: -58, 'text-anchor': 'middle' }, ['Arundhati'])
    ]);
  }

  /* Every event gets a constellation of its own, worked out from its name. */
  function drawFigure(name) {
    const random = seeded(name);
    const count = 5 + Math.floor(random() * 3);
    const spots = Array.from({ length: count }, (_, i) => ({ x: 24 + (i / (count - 1)) * 252, y: 30 + random() * 130, size: 4 + random() * 5 }));
    const branch = { x: spots[2].x + 26, y: spots[2].y > 95 ? spots[2].y - 62 : spots[2].y + 62, size: 4 };
    return svg('svg', { viewBox: '0 0 300 190' }, [
      ...[40, 90, 140, 190, 240].map((r) => svg('circle', { class: 'chart', cx: 40, cy: -40, r: r * 1.5 })),
      ...[8, 28, 48, 68, 88].map((a) => svg('path', { class: 'chart', d: `M40 -40L${40 + Math.cos((a * Math.PI) / 180) * 420} ${-40 + Math.sin((a * Math.PI) / 180) * 420}` })),
      ...spots.slice(1).map((spot, i) => line(spots[i], spot, 'figure')), line(spots[2], branch, 'figure'),
      ...[...spots, branch].map(({ x, y, size }) => svg('path', { class: 'mark', transform: `translate(${x} ${y})`, d: `M0 ${-size * 1.7}L${size * 0.42} ${-size * 0.42}L${size * 1.7} 0L${size * 0.42} ${size * 0.42}L0 ${size * 1.7}L${-size * 0.42} ${size * 0.42}L${-size * 1.7} 0L${-size * 0.42} ${-size * 0.42}Z` }))
    ]);
  }

  function createEvent(event, config) {
    return el('li', { class: 'event', 'data-reveal': true }, [
      el('div', { class: 'event__figure', 'aria-hidden': 'true' }, [drawFigure(event.name)]),
      el('div', {}, [
        el('h2', {}, [event.name, event.localName && el('span', { lang: 'hi', text: event.localName })]),
        ...eventBody(event, config)
      ])
    ]);
  }

  /* A long exposure around the pole: one arc for each night. */
  function showTrails(days) {
    const random = seeded('trails');
    const arcs = Array.from({ length: Math.min(days, MAX_TRAILS) }, () => {
      const radius = 10 + Math.sqrt(random()) * 185;
      const from = random() * Math.PI * 2;
      const to = from + 0.62;
      const at = (angle) => `${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`;
      return svg('path', { class: random() > 0.86 ? 'trail trail--warm' : 'trail', d: `M${at(from)}A${radius} ${radius} 0 0 1 ${at(to)}`, 'stroke-width': 0.8 + random() * 1.7, opacity: 0.4 + random() * 0.6 });
    });
    document.querySelector('[data-trails]').replaceChildren(svg('svg', { viewBox: '-200 -200 400 400' }, [...arcs, svg('circle', { class: 'star__core', r: 3 })]));
  }

  start((ctx) => {
    document.querySelector('[data-hero-sky]').append(drawHero());
    document.querySelector('[data-pair]').append(drawPair());
    document.querySelector('[data-events]').append(...ctx.events.map((event) => createEvent(event, ctx.config)));
    runDays(ctx, ['night', 'nights'], ({ days, label }) => {
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label;
      showTrails(days);
    });
    setupSky(ctx.cover);
  });
})();
