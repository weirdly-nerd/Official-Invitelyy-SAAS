(function () {
  'use strict';

  const { start, el, all, eventActions, runCountdown, isReduced } = window.InviteDom;
  const Core = window.InviteCore;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const MOON_RADIUS = 50;
  const LOWEST = 0.74;
  const HIGHEST = 0.4;
  const DRAG_SPAN = 0.42;
  const AUTO_RISE_MS = 1500;
  const EXIT_MS = 1850;
  const DEPTH_PX = 9;

  function lamp() {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'niche__lamp');
    svg.setAttribute('viewBox', '0 0 68 170');
    svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
    svg.setAttribute('aria-hidden', 'true');
    const shapes = [
      ['M34-90V92', { fill: 'none', stroke: '#e2b45c', 'stroke-width': 2 }],
      ['M24 92h20l6 12H18z', { fill: '#e2b45c' }],
      ['M18 104h32l10 22-14 26H22L8 126z', { class: 'niche__glass' }],
      ['M18 104h32l10 22-14 26H22L8 126zM34 104v48M8 126h52M18 104l8 22-4 26M50 104l-8 22 4 26', { fill: 'none', stroke: '#e2b45c', 'stroke-width': 2, 'stroke-linejoin': 'round' }],
      ['M24 152h20l-10 16z', { fill: '#e2b45c' }]
    ];
    svg.append(...shapes.map(([d, attributes]) => {
      const path = document.createElementNS(SVG_NS, 'path');
      Object.entries({ d, ...attributes }).forEach(([name, value]) => path.setAttribute(name, value));
      return path;
    }));
    return svg;
  }

  function createNiche(event, isMain, config) {
    return el('li', { class: `niche${isMain ? ' is-main' : ''}`, 'data-reveal': true }, [
      lamp(),
      el('h2', { text: event.name }),
      event.localName && el('p', { class: 'niche__local', lang: 'ur', dir: 'rtl', text: event.localName }),
      el('p', { class: 'niche__time', text: Core.eventWhen(event, config.timeZone) }),
      el('p', { text: Core.eventPlace(event) }),
      el('div', { class: 'niche__more' }, [
        event.dress && el('p', { text: `Wear: ${event.dress}` }),
        event.note && el('p', { text: event.note })
      ]),
      eventActions(event, config)
    ]);
  }

  const setText = (name, value) => all(`[data-text="${name}"]`).forEach((node) => {
    node.hidden = !value;
    node.textContent = value;
  });

  function setNames(config, mainEvent) {
    const { first, firstLocal, second, secondLocal } = config.couple;
    setText('localNames', Core.localNames({ firstLocal, secondLocal }, 'و'));
    setText('hijri', config.hijriDate || Core.hijriDate(mainEvent.start, config.timeZone));
    document.querySelector('.room h1').style.setProperty('--longest', Math.max(first.length + 1, second.length));
  }

  function drawMoon(event) {
    const moon = Core.moonPhase(Date.parse(event.start));
    const percent = Math.round(moon.illumination * 100);
    document.querySelector('[data-moon-path]').setAttribute('d', Core.moonPath(moon.phase, MOON_RADIUS));
    document.querySelector('[data-moon]').setAttribute('aria-label', `The moon on the wedding day: ${moon.name}, ${percent}% lit`);
    document.querySelector('[data-moon-text]').textContent = `This is the moon we'll have that night: a ${moon.name}, ${percent}% lit.`;
  }

  function nightLabel(days, isPast, eventName) {
    if (isPast) return 'nights left. Alhamdulillah.';
    if (days === 0) return 'nights left. Today, inshallah.';
    return `${days === 1 ? 'night' : 'nights'} until the ${eventName.toLowerCase()}`;
  }

  function startNights(event, timeZone) {
    runCountdown(event, ({ isPast }) => {
      const days = Math.max(0, Core.calendarDaysUntil(event.start, Date.now(), timeZone));
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = nightLabel(days, isPast, event.name);
    });
  }

  /* rise goes from 0 (light low, screen dark) to 1 (light behind the middle of the screen). */
  function setupLight(cover) {
    const stage = cover.element;
    let rise = 0;
    let grab = null;
    let isRising = false;

    const place = (value, x = window.innerWidth / 2) => {
      rise = Math.max(0, Math.min(1, value));
      const height = window.innerHeight;
      const fromCentre = x - window.innerWidth / 2;
      const y = height * (LOWEST - (LOWEST - HIGHEST) * rise);
      stage.style.setProperty('--rise', rise);
      stage.style.setProperty('--sun-x', `${fromCentre * (1 - rise)}px`);
      stage.style.setProperty('--sun-y', `${y}px`);
      stage.style.setProperty('--depth-x', `${(-fromCentre / window.innerWidth) * DEPTH_PX}px`);
      stage.style.setProperty('--depth-y', `${(0.5 - y / height) * DEPTH_PX * 2}px`);
    };

    const finish = () => {
      if (isRising) return;
      isRising = true;
      grab = null;
      if (isReduced) {
        place(1);
        cover.open(EXIT_MS);
        return;
      }
      const from = rise;
      const duration = AUTO_RISE_MS * (1 - from) + 1;
      const began = performance.now();
      const frame = (now) => {
        const t = Math.min(1, Math.max(0, now - began) / duration);
        place(from + (1 - from) * t);
        if (t < 1) requestAnimationFrame(frame);
        else cover.open(EXIT_MS);
      };
      requestAnimationFrame(frame);
    };

    stage.addEventListener('pointerdown', (event) => {
      if (isRising || event.target.closest('button')) return;
      stage.setPointerCapture(event.pointerId);
      grab = { y: event.clientY, rise };
    });
    stage.addEventListener('pointermove', (event) => {
      if (isRising) return;
      const lifted = grab ? grab.rise + (grab.y - event.clientY) / (window.innerHeight * DRAG_SPAN) : rise;
      place(lifted, event.clientX);
      if (grab && rise > 0.96) finish();
    });
    const letGo = () => { grab = null; };
    stage.addEventListener('pointerup', letGo);
    stage.addEventListener('pointercancel', letGo);
    stage.querySelector('[data-raise]').addEventListener('click', finish);
    place(0);
  }

  start(({ config, events, mainEvent, cover }) => {
    setNames(config, mainEvent);
    drawMoon(mainEvent);
    startNights(mainEvent, config.timeZone);
    document.querySelector('[data-events]').append(...events.map((event) => createNiche(event, event === mainEvent, config)));
    setupLight(cover);
  });
})();
