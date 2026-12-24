(function () {
  'use strict';

  const { start, el, all, eventActions, runCountdown } = window.InviteDom;
  const Core = window.InviteCore;
  const EXIT_MS = 3200;
  const WINDOW_COUNT = 5;
  const SWAG_WIDTH = 120;
  const SWAG_COUNT = 50;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  /* Marigolds are dots on a dashed line: zero-length dashes with round caps. */
  function drawGarland(svg) {
    const swags = Array.from({ length: SWAG_COUNT }, (_, i) => `Q${(i + 0.5) * SWAG_WIDTH} 100 ${(i + 1) * SWAG_WIDTH} 0`);
    const d = `M0 0${swags.join('')}`;
    svg.setAttribute('viewBox', `0 0 ${SWAG_WIDTH * SWAG_COUNT} 100`);
    svg.append(...[['#e8741c', 20, 0], ['#f8b62b', 12, 7]].map(([color, width, offset]) => {
      const path = document.createElementNS(SVG_NS, 'path');
      Object.entries({ d, fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-dasharray': '0 14', 'stroke-dashoffset': offset })
        .forEach(([name, value]) => path.setAttribute(name, value));
      return path;
    }));
  }

  function setClock(time) {
    const [, hour, minute] = time.match(/(\d+):(\d+)/).map(Number);
    const clock = document.querySelector('[data-clock]');
    clock.setAttribute('aria-label', `Station clock showing ${time}`);
    clock.querySelector('[data-clock-hour]').setAttribute('transform', `rotate(${hour * 30 + minute / 2} 60 104)`);
    clock.querySelector('[data-clock-minute]').setAttribute('transform', `rotate(${minute * 6} 60 104)`);
    clock.querySelector('[data-clock-ticks]').append(...Array.from({ length: 12 }, (_, i) => {
      const tick = document.createElementNS(SVG_NS, 'path');
      tick.setAttribute('d', 'M60 60v7');
      tick.setAttribute('transform', `rotate(${i * 30} 60 104)`);
      return tick;
    }));
  }

  const setText = (name, value) => all(`[data-text="${name}"]`).forEach((node) => {
    node.hidden = !value;
    node.textContent = value;
  });

  function setSigns({ config, mainEvent, date }) {
    const { first, firstLocal, second, secondLocal } = config.couple;
    const junction = `${first} ${second} Jn.`;
    setText('junction', junction);
    setText('junctionLocal', firstLocal && secondLocal ? `${firstLocal} ${secondLocal}${Core.isSameScript(firstLocal, secondLocal, 'जं') ? '\u00a0जं.' : ''}` : '');
    setText('ticketNumber', `No. ${mainEvent.start.slice(2, 10).replace(/-/g, '')}`);
    setText('shortDate', `${date.day} ${date.monthShort} ${date.year}`);
    document.querySelector('.board__name').style.setProperty('--chars', junction.length);
    document.querySelector('.ticket').style.setProperty('--chars', Math.max(first.length, second.length));
  }

  function chartRow({ name, detail, from, status }) {
    return el('tr', {}, [
      el('td', {}, [el('b', { text: name }), detail && el('span', { text: detail })]),
      el('td', { text: from || '' }),
      el('td', { text: status })
    ]);
  }

  function fillChart({ config, params }) {
    const families = (config.families || []).map((family) => chartRow({
      name: family.name,
      detail: [family.relation, family.parents].filter(Boolean).join(' '),
      from: family.from,
      status: 'Confirmed'
    }));
    const guest = chartRow({ name: params.guest || 'You', from: 'Wherever you are', status: 'Window seat' });
    document.querySelector('[data-chart]').append(...families, guest);
  }

  function createStop(event, config) {
    const date = Core.eventDate(event, config.timeZone);
    return el('li', { class: 'stop', 'data-reveal': true }, [
      el('span', { class: 'stop__signal', 'aria-hidden': 'true' }, [el('i'), el('i')]),
      el('h3', { class: 'stop__board' }, [event.localName && el('span', { lang: 'hi', text: event.localName }), event.name]),
      el('p', { class: 'stop__time', text: [date.time, `${date.weekday} ${date.day} ${date.month}`].filter(Boolean).join(', ') }),
      el('p', { class: 'stop__place', text: Core.eventPlace(event) }),
      el('div', { class: 'stop__details' }, [
        event.dress && el('p', { text: `Wear: ${event.dress}` }),
        event.note && el('p', { text: event.note })
      ]),
      eventActions(event, config)
    ]);
  }

  function setFlaps(cell, text) {
    const digits = Array.from(text);
    if (cell.children.length !== digits.length) {
      cell.replaceChildren(...digits.map((digit) => el('span', { class: 'flap', text: digit })));
      return;
    }
    digits.forEach((digit, index) => {
      const flap = cell.children[index];
      if (flap.textContent === digit) return;
      const next = el('span', { class: 'flap is-flipping', text: digit });
      flap.replaceWith(next);
    });
  }

  function startBoard(event) {
    const units = ['days', 'hours', 'minutes', 'seconds'];
    const cells = units.map((unit) => el('dd', { 'data-unit': unit }));
    document.querySelector('[data-flaps]').append(...units.map((unit, i) => el('div', {}, [el('dt', { text: unit }), cells[i]])));
    const status = document.querySelector('[data-status]');
    runCountdown(event, (left) => {
      cells.forEach((cell, i) => setFlaps(cell, String(left[units[i]]).padStart(2, '0')));
      if (left.isToday) status.textContent = 'Departing today. See you on the platform.';
      if (left.isPast) status.textContent = 'Departed, with everyone we love on board.';
    });
  }

  drawGarland(document.querySelector('[data-garland]'));
  document.querySelector('[data-windows]').append(...Array.from({ length: WINDOW_COUNT }, () => el('span', { class: 'coach__window' })));

  start((ctx) => {
    setSigns(ctx);
    if (ctx.mainEvent.timeTba) document.querySelector('[data-clock]').remove();
    else setClock(ctx.date.time);
    fillChart(ctx);
    document.querySelector('[data-stops]').append(...ctx.events.map((event) => createStop(event, ctx.config)));
    startBoard(ctx.mainEvent);
    ctx.cover.element.querySelector('[data-punch]').addEventListener('click', () => ctx.cover.open(EXIT_MS));
  });
})();
