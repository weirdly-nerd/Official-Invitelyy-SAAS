(function () {
  'use strict';

  const { start, el, eventBody, runDays } = window.InviteDom;
  const { svg, createSteps, onDrag } = window.InviteStage;
  const Core = window.InviteCore;
  const WICKS = [{ x: 62, y: 128 }, { x: 131, y: 143 }, { x: 200, y: 148 }, { x: 269, y: 143 }, { x: 338, y: 128 }];
  const EXIT_MS = 1500;
  const REACH = 0.1;
  const RINGS = [8, 14, 20, 26, 32, 38, 44, 50, 56, 62];
  const PETALS = ['#f2a81d', '#d6541f', '#e07a9b', '#f7ca45', '#7a1f3d', '#d6541f', '#3f7d4b', '#f2a81d', '#e07a9b', '#7a1f3d'];
  const FLAME = 'M0 6C-13 -2 -9 -18 0 -40C9 -18 13 -2 0 6Z';

  const flat = (d, fill) => svg('path', { d, fill });

  /* A nilavilakku, the tall brass lamp, turned on a lathe and seen straight on. */
  function drawLamp() {
    const flames = WICKS.map(({ x, y }) => svg('g', { class: 'flame', transform: `translate(${x} ${y})` }, [
      svg('g', { class: 'flame__fire' }, [
        svg('circle', { class: 'flame__glow', r: 58, cy: -16, fill: 'url(#lamp-glow)' }),
        flat(FLAME, '#ff9a1f'), svg('path', { d: FLAME, fill: '#fff3b8', transform: 'scale(.52)' })
      ]),
      svg('path', { d: 'M0 14V2', stroke: '#fff8e4', 'stroke-width': 5, 'stroke-linecap': 'round' })
    ]));
    const art = svg('svg', { viewBox: '0 0 400 640', 'aria-hidden': 'true' }, [
      svg('defs', {}, [
        svg('linearGradient', { id: 'lamp-brass' }, [['0', '#6d4a10'], ['.25', '#e9bf57'], ['.42', '#fff0b3'], ['.6', '#c98f28'], ['1', '#5d3d0c']].map(([offset, colour]) => svg('stop', { offset, 'stop-color': colour }))),
        svg('radialGradient', { id: 'lamp-glow' }, [svg('stop', { offset: 0, 'stop-color': '#ffc65a', 'stop-opacity': 0.75 }), svg('stop', { offset: 1, 'stop-color': '#ffc65a', 'stop-opacity': 0 })])
      ]),
      flat('M200 4C206 20 216 26 214 42C228 46 230 62 214 68L220 98H180L186 68C170 62 172 46 186 42C184 26 194 20 200 4Z', 'url(#lamp-brass)'),
      flat('M184 96H216L212 150H188Z', 'url(#lamp-brass)'),
      flat('M40 136Q200 176 360 136Q352 186 236 202H164Q48 186 40 136Z', 'url(#lamp-brass)'),
      flat('M176 200H224L216 236H184ZM168 234H232V248H168ZM186 246H214L210 330H190ZM170 328H230V340H170ZM160 338H240V354H160ZM176 352H224L212 440H188ZM166 438H234V452H166ZM182 450H218L226 520H174Z', 'url(#lamp-brass)'),
      flat('M150 518H250V534H150ZM112 562Q120 534 160 532H240Q280 534 288 562ZM84 562H316Q330 590 340 606H60Q70 590 84 562ZM52 604H348V622H52Z', 'url(#lamp-brass)'),
      ...flames
    ]);
    return { art, flames };
  }

  function setupLamp(cover) {
    const holder = cover.element.querySelector('[data-lamp]');
    const { art, flames } = drawLamp();
    holder.append(art);
    const steps = createSteps({
      total: WICKS.length,
      gapMs: 330,
      settleMs: 1100,
      apply(index, lit) {
        flames[index].classList.add('is-lit');
        cover.element.style.setProperty('--lit', String(lit / WICKS.length));
      },
      onDone: () => cover.open(EXIT_MS)
    });
    const reach = ({ x, y }) => {
      const box = art.getBoundingClientRect();
      const scale = box.width / 400;
      WICKS.forEach((wick, index) => {
        const isNear = Math.abs(box.left + wick.x * scale - x) < 400 * scale * REACH && Math.abs(box.top + (wick.y - 14) * scale - y) < 90 * scale;
        if (isNear) steps.take(index);
      });
    };
    onDrag(cover.element, { start: reach, move: reach });
    cover.element.querySelector('[data-finish]').addEventListener('click', steps.finish);
  }

  /* A flower carpet with one petal for each day left. It fills from the middle. */
  function showPookalam(days) {
    let left = days;
    const petals = RINGS.flatMap((count, ring) => {
      const filled = Math.min(count, Math.max(0, left));
      left -= count;
      const away = 24 + ring * 17;
      const wide = Math.min(11, (Math.PI * away) / count);
      return Array.from({ length: filled }, (_, i) => svg('path', {
        d: `M0 ${-away - 19}Q${wide * 1.25} ${-away - 5} 0 ${-away + 3}Q${-wide * 1.25} ${-away - 5} 0 ${-away - 19}Z`,
        transform: `rotate(${(360 / count) * i})`, fill: PETALS[ring]
      }));
    }).reverse();
    document.querySelector('[data-pookalam]').replaceChildren(svg('svg', { viewBox: '-200 -200 400 400' }, [
      ...petals, svg('circle', { r: 18, fill: '#b98a2c' }), svg('path', { d: FLAME, fill: '#ff9a1f', transform: 'translate(0 8) scale(.6)' }), svg('path', { d: FLAME, fill: '#fff3b8', transform: 'translate(0 6) scale(.3)' })
    ]));
  }

  function createEvent(event, config) {
    const date = Core.eventDate(event, config.timeZone);
    return el('li', { class: 'event' }, [
      el('p', { class: 'event__clock', 'aria-hidden': 'true', text: date.time.replace(/ [ap]m$/, '') || date.day }),
      el('div', {}, [
        event.localName && el('p', { class: 'event__local', lang: 'ml', text: event.localName }),
        el('h2', { text: event.name }),
        ...eventBody(event, config)
      ])
    ]);
  }

  start((ctx) => {
    document.querySelector('[data-events]').append(...ctx.events.map((event) => createEvent(event, ctx.config)));
    runDays(ctx, ['day', 'days'], ({ days, label }) => {
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label;
      showPookalam(days);
    });
    setupLamp(ctx.cover);
  });
})();
