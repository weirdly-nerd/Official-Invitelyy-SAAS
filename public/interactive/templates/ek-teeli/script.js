(function () {
  'use strict';

  const { start, el, all, eventActions, runCountdown, isReduced } = window.InviteDom;
  const Core = window.InviteCore;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const HOURS_PER_DAY = 24;
  const STRIKE_DISTANCE = 130;
  const STRIP_MARGIN = 34;
  const BURN_MS = 750;
  const EXIT_MS = 1600;
  const AUTO_STRIKE_MS = 750;
  const DRAWINGS = ['hand', 'drum', 'sun', 'fire', 'moon', 'rings'];
  /* Events made in the app do not name a drawing, so it is chosen from the event's own name. */
  const DRAWING_WORDS = [
    [/meh[ea]n?di|henna/i, 'hand'], [/haldi|pithi|breakfast|brunch/i, 'sun'], [/sangeet|garba|cocktail|party/i, 'drum'],
    [/engage|ring|roka|sagai/i, 'rings'], [/reception|walima|dinner/i, 'moon']
  ];

  function drawing(name) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'art');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('aria-hidden', 'true');
    svg.append(...['tint', 'ink'].map((layer) => {
      const use = document.createElementNS(SVG_NS, 'use');
      use.setAttribute('class', layer);
      use.setAttribute('href', `#art-${DRAWINGS.includes(name) ? name : 'fire'}`);
      return use;
    }));
    return svg;
  }

  const drawingFor = ({ art, name }) => art || DRAWING_WORDS.find(([words]) => words.test(name))?.[1];

  function createBox(event, config) {
    return el('li', { class: 'box', 'data-reveal': true }, [
      el('div', { class: 'box__sleeve' }, [
        el('div', {}, [
          el('h3', {}, [event.localName && el('span', { lang: 'hi', text: event.localName }), event.name]),
          el('p', { text: Core.eventWhen(event, config.timeZone) })
        ]),
        drawing(drawingFor(event))
      ]),
      el('div', { class: 'box__tray' }, [
        el('div', {}, [
          el('p', {}, [el('strong', { text: Core.eventPlace(event) })]),
          event.dress && el('p', { text: `Wear: ${event.dress}` }),
          event.note && el('p', { text: event.note }),
          eventActions(event, config)
        ])
      ])
    ]);
  }

  function fillHouses({ families = [] }) {
    const section = document.querySelector('[data-houses]');
    section.hidden = families.length === 0;
    section.append(...families.map((family) => el('div', { class: 'house' }, [
      el('h3', { text: family.name }),
      el('p', { text: Core.familyLine(family) })
    ])));
  }

  function startSticks(event) {
    const row = document.querySelector('[data-sticks]');
    const sticks = Array.from({ length: HOURS_PER_DAY }, () => el('span', { class: 'stick' }));
    row.append(...sticks);
    const label = ({ days, isPast, isToday }) => {
      if (isPast) return 'days left. It is lit!';
      if (isToday) return 'days left. It’s today!';
      return `${days === 1 ? 'day' : 'days'} to go`;
    };
    runCountdown(event, (left) => {
      const { days, hours, minutes } = left;
      sticks.forEach((stick, i) => stick.classList.toggle('is-burnt', i >= hours));
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label(left);
      document.querySelector('[data-hours]').textContent = `And ${hours} hours, ${minutes} minutes. One match burns every hour.`;
      row.setAttribute('aria-label', `${hours} of 24 matches left unburnt`);
    });
  }

  function setNames({ first, firstLocal, second, secondLocal }) {
    all('[data-text="localNames"]').forEach((node) => {
      node.textContent = Core.localNames({ firstLocal, secondLocal }, 'और');
      node.hidden = !node.textContent;
    });
    const names = document.querySelector('.label__names');
    names.style.setProperty('--chars', Math.max(first.length, second.length, 4));
    names.style.setProperty('--total', first.length + second.length + 2);
  }

  /* The match follows the pointer. Dragging its head far enough along the strip lights it. */
  function setupStrike(cover) {
    const stage = cover.element;
    const match = stage.querySelector('[data-match]');
    const strip = stage.querySelector('[data-strip]');
    const page = document.documentElement;
    let isLit = false;
    let rubbed = 0;
    let last = null;

    const moveMatch = (x, y) => {
      match.style.setProperty('--mx', `${x}px`);
      match.style.setProperty('--my', `${y}px`);
    };

    const ignite = (x, y) => {
      if (isLit) return;
      isLit = true;
      moveMatch(x, y);
      page.style.setProperty('--x', `${x}px`);
      page.style.setProperty('--y', `${y - 40}px`);
      stage.classList.add('is-lit');
      setTimeout(() => cover.open(EXIT_MS), isReduced ? 0 : BURN_MS);
    };

    const isOnStrip = (y) => {
      const box = strip.getBoundingClientRect();
      return y > box.top - STRIP_MARGIN && y < box.bottom + STRIP_MARGIN;
    };

    stage.addEventListener('pointerdown', (event) => {
      if (isLit || event.target.closest('button')) return;
      stage.setPointerCapture(event.pointerId);
      last = { x: event.clientX, y: event.clientY };
      rubbed = 0;
      moveMatch(last.x, last.y);
    });
    stage.addEventListener('pointermove', (event) => {
      if (isLit || !last) return;
      const { clientX: x, clientY: y } = event;
      rubbed = isOnStrip(y) ? rubbed + Math.abs(x - last.x) : 0;
      last = { x, y };
      moveMatch(x, y);
      if (rubbed > STRIKE_DISTANCE) ignite(x, y);
    });
    const letGo = () => { last = null; };
    stage.addEventListener('pointerup', letGo);
    stage.addEventListener('pointercancel', letGo);

    stage.querySelector('[data-strike]').addEventListener('click', () => {
      if (isLit) return;
      const box = strip.getBoundingClientRect();
      const y = box.top + box.height / 2;
      const from = box.left + box.width * 0.15;
      const to = box.left + box.width * 0.8;
      if (isReduced) {
        ignite(to, y);
        return;
      }
      const at = (x) => ({ transform: `translate3d(${x - 11}px, ${y - 14}px, 0) rotate(14deg)` });
      const slide = match.animate([{}, { ...at(from), offset: 0.55 }, { ...at(to), offset: 1 }], { duration: AUTO_STRIKE_MS, easing: 'ease-in-out' });
      slide.onfinish = () => ignite(to, y);
    });
  }

  start((ctx) => {
    setNames(ctx.config.couple);
    fillHouses(ctx.config);
    startSticks(ctx.mainEvent);
    document.querySelector('[data-boxes]').append(...ctx.events.map((event) => createBox(event, ctx.config)));
    setupStrike(ctx.cover);
  });
})();
