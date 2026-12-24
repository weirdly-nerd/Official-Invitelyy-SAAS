(function () {
  'use strict';

  const { start, el, all, eventActions, runCountdown, isReduced } = window.InviteDom;
  const Core = window.InviteCore;
  const Kolam = window.Kolam;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const COUPLE_KOLAM_SIZE = 4;
  const GUEST_KOLAM_SIZE = 2;
  const MAX_EVENT_KOLAM_SIZE = 4;
  const BRAID_LENGTH = 48;
  const DRAG_TO_FINISH = 1100;
  const AUTO_DRAW_MS = 3600;
  const FINISH_ABOVE = 0.92;
  const EXIT_MS = 1700;
  const MAX_DAWN_DOTS = 400;

  function svgNode(name, attributes) {
    const node = document.createElementNS(SVG_NS, name);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  }

  function drawKolam({ dots, path }, viewBox, extra = {}) {
    const svg = svgNode('svg', { class: 'kolam', viewBox, 'aria-hidden': 'true', ...extra });
    svg.append(
      ...dots.map((dot) => svgNode('circle', { class: 'kolam__dot', cx: dot.x * Kolam.SPACING, cy: dot.y * Kolam.SPACING, r: 8.5 })),
      svgNode('path', { class: 'kolam__dust', d: path, pathLength: 1 }),
      svgNode('path', { class: 'kolam__line', d: path, pathLength: 1 })
    );
    return svg;
  }

  function squareKolam(seed, size) {
    const reach = (size + 0.6) * Kolam.SPACING;
    return drawKolam(Kolam.create(seed, size), `${-reach} ${-reach} ${reach * 2} ${reach * 2}`);
  }

  const braid = () => drawKolam(Kolam.strip(BRAID_LENGTH), `-50 -60 ${BRAID_LENGTH * Kolam.SPACING} 120`, { preserveAspectRatio: 'xMinYMid slice' });

  function createEvent(event, index, config) {
    const date = Core.eventDate(event, config.timeZone);
    const size = Math.min(index + 1, MAX_EVENT_KOLAM_SIZE);
    const title = el('h2', { text: event.name });
    title.style.setProperty('--chars', event.name.length);
    const item = el('li', { class: 'day', 'data-reveal': true }, [
      el('div', { class: 'day__kolam' }, [squareKolam(`${event.name} ${Core.coupleNames(config)}`, size)]),
      el('div', {}, [
        title,
        event.localName && el('p', { class: 'day__local', lang: 'ta', text: event.localName }),
        el('p', { class: 'day__time', text: [`${date.weekday}, ${date.day} ${date.month}`, date.time].filter(Boolean).join(' at ') }),
        el('p', { text: Core.eventPlace(event) }),
        el('div', { class: 'day__more' }, [
          event.dress && el('p', { text: `Wear: ${event.dress}` }),
          event.note && el('p', { text: event.note })
        ]),
        eventActions(event, config)
      ])
    ]);
    item.style.setProperty('--span', `${38 + size * 14}vw`);
    return item;
  }

  function setNames({ first, firstLocal, second, secondLocal }) {
    all('[data-text="localNames"]').forEach((node) => {
      node.textContent = [firstLocal, secondLocal].filter(Boolean).join(' & ');
      node.hidden = !node.textContent;
    });
    const title = document.querySelector('.doorstep h1');
    title.style.setProperty('--longest', Math.max(first.length, second.length));
  }

  function dawnLabel(days, isPast) {
    if (days > 0) return `${days === 1 ? 'dawn' : 'dawns'} to go`;
    if (days < 0) return "dawns left. We're married.";
    return isPast ? 'dawns left. Today we married.' : 'dawns left. Today we marry.';
  }

  function startDawns(event, timeZone) {
    const field = document.querySelector('[data-dots]');
    let shown = '';
    runCountdown(event, ({ isPast }) => {
      const daysUntil = Core.calendarDaysUntil(event.start, Date.now(), timeZone);
      const days = Math.max(0, daysUntil);
      const label = dawnLabel(daysUntil, isPast);
      if (`${days} ${label}` === shown) return;
      shown = `${days} ${label}`;
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label;
      const count = Math.min(days, MAX_DAWN_DOTS);
      field.style.setProperty('--dot-size', count > 120 ? '8px' : '14px');
      field.style.setProperty('--gap', count > 120 ? '11px' : '20px');
      field.replaceChildren(...Array.from({ length: count }, () => el('i')));
    });
  }

  /* Any dragging draws the line. It does not have to follow the pattern exactly. */
  function setupDrawing(cover, seed) {
    const stage = cover.element;
    const svg = squareKolam(seed, COUPLE_KOLAM_SIZE);
    const line = svg.querySelector('.kolam__line');
    const tip = svgNode('circle', { class: 'kolam__tip', r: 14 });
    svg.append(tip);
    stage.querySelector('[data-cover-kolam]').append(svg);
    /* getPointAtLength works in real units, not in the pathLength of 1 used for dashes. */
    const length = line.getTotalLength();
    let progress = 0;
    let last = null;
    let isAuto = false;

    const setProgress = (value) => {
      progress = Math.min(1, value);
      svg.style.setProperty('--undrawn', 1 - progress);
      const point = line.getPointAtLength(progress * length);
      tip.setAttribute('cx', point.x);
      tip.setAttribute('cy', point.y);
      stage.classList.toggle('is-drawing', progress > 0);
      if (progress === 1) cover.open(EXIT_MS);
    };

    const autoDraw = () => {
      if (isAuto) return;
      isAuto = true;
      if (isReduced) {
        setProgress(1);
        return;
      }
      const from = progress;
      const duration = AUTO_DRAW_MS * (1 - from);
      const began = performance.now();
      const frame = (now) => {
        setProgress(from + (1 - from) * Math.min(1, Math.max(0, now - began) / duration));
        if (progress < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };

    stage.addEventListener('pointerdown', (event) => {
      if (event.target.closest('button')) return;
      stage.setPointerCapture(event.pointerId);
      last = { x: event.clientX, y: event.clientY };
    });
    stage.addEventListener('pointermove', (event) => {
      if (!last || isAuto) return;
      const moved = Math.hypot(event.clientX - last.x, event.clientY - last.y);
      last = { x: event.clientX, y: event.clientY };
      setProgress(progress + moved / DRAG_TO_FINISH);
      if (progress > FINISH_ABOVE) autoDraw();
    });
    const letGo = () => { last = null; };
    stage.addEventListener('pointerup', letGo);
    stage.addEventListener('pointercancel', letGo);
    stage.querySelector('[data-draw]').addEventListener('click', autoDraw);
    setProgress(0);
  }

  start((ctx) => {
    const { config, params, events, mainEvent, cover } = ctx;
    const seed = Core.coupleNames(config);
    setNames(config.couple);
    document.querySelector('[data-couple-kolam]').append(squareKolam(seed, COUPLE_KOLAM_SIZE));
    document.querySelector('[data-guest-kolam]').append(squareKolam(params.guest || 'You', GUEST_KOLAM_SIZE));
    document.querySelector('[data-guest-label]').textContent = params.guest ? `the name ${params.guest}` : 'the word “you”';
    all('[data-braid]').forEach((node) => node.append(braid()));
    startDawns(mainEvent, config.timeZone);
    document.querySelector('[data-events]').append(...events.map((event, index) => createEvent(event, index, config)));
    setupDrawing(cover, seed);
  });
})();
