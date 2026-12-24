(function () {
  'use strict';

  const { start, el, all, eventBody, runDays } = window.InviteDom;
  const { svg, createProgress, onDrag, clamp } = window.InviteStage;
  const Core = window.InviteCore;
  const COLOURS = [['#d61f69', '#ffc21a'], ['#ffc21a', '#1c7a55'], ['#f26a1b', '#2b2470'], ['#1c7a55', '#ffe9b8'], ['#2b2470', '#d61f69']];
  const PULL_TO_FINISH = 1500;
  const AUTO_FLY_MS = 2600;
  const EXIT_MS = 1500;
  const MAX_WEEKS = 26;
  const DAYS_PER_WEEK = 7;

  /* A patang: diamond, two paper colours, bamboo spine and bow, small tail. */
  function kite(index, label) {
    const [paper, patch] = COLOURS[index % COLOURS.length];
    return svg('svg', { class: 'kite', viewBox: '0 0 200 240' }, [
      svg('path', { d: 'M100 198l-20 34h40z', fill: patch }),
      svg('path', { d: 'M100 4L192 96L100 204L8 96z', fill: paper }),
      svg('path', { d: 'M100 4L192 96H8z', fill: patch, opacity: label ? 0 : 1 }),
      label ? svg('path', { d: 'M100 4L146 50H54z', fill: patch }) : svg('circle', { cx: 100, cy: 96, r: 30, fill: paper }),
      svg('path', { d: 'M100 4V204M8 96Q100 16 192 96', fill: 'none', stroke: '#3a2412', 'stroke-width': 3, opacity: label ? 0.35 : 0.8 })
    ]);
  }

  function createEvent(event, index, config) {
    const date = Core.dateParts(event.start, config.timeZone);
    return el('li', { class: 'event', 'data-reveal': true }, [
      el('div', { class: 'event__kite' }, [
        kite(index, true),
        el('p', { class: `event__day event__day--${index % COLOURS.length}` }, [el('b', { text: date.day }), el('span', { text: date.monthShort })])
      ]),
      el('div', { class: 'event__text' }, [
        event.localName && el('p', { class: 'event__local', lang: 'gu', text: event.localName }),
        el('h2', { text: event.name }),
        ...eventBody(event, config)
      ])
    ]);
  }

  /* One small kite for each week left, strung along a sagging line. */
  function showWeeks(days) {
    const weeks = clamp(Math.ceil(days / DAYS_PER_WEEK), 0, MAX_WEEKS);
    const step = 1000 / (weeks + 1);
    const size = clamp(step / 44, 0.9, 2.6);
    const sag = (x) => 30 + 90 * (1 - ((x - 500) / 500) ** 2);
    const flags = Array.from({ length: weeks }, (_, i) => {
      const x = step * (i + 1);
      const [paper, patch] = COLOURS[i % COLOURS.length];
      return svg('g', { transform: `translate(${x} ${sag(x)}) rotate(${(x - 500) / -28}) scale(${size})` }, [
        svg('path', { d: 'M0 0l17 20-17 24-17-24z', fill: paper }),
        svg('path', { d: 'M0 0l17 20h-34z', fill: patch })
      ]);
    });
    document.querySelector('[data-weeks]').replaceChildren(svg('svg', { viewBox: '0 0 1000 250' }, [
      svg('path', { d: 'M0 30Q500 210 1000 30', fill: 'none', stroke: '#fff', 'stroke-width': 2 }), ...flags
    ]));
    document.querySelector('[data-weeks-label]').textContent = weeks > 0 ? 'One kite on the line for every week left.' : 'Every kite is in the air.';
  }

  function setupFlight(cover) {
    const stage = cover.element;
    const flyer = stage.querySelector('[data-flyer]');
    const line = stage.querySelector('[data-line] path');
    let hand = null;
    flyer.append(kite(0));

    const render = (height) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const at = { x: w * (0.5 + Math.sin(height * 11) * 0.2 * (1 - height * 0.4)), y: h * (0.44 - height * 0.34) };
      const grip = hand || { x: w * 0.5, y: h * 0.9 };
      const size = 1 - height * 0.5;
      flyer.style.transform = `translate3d(${at.x}px, ${at.y}px, 0) rotate(${Math.cos(height * 11) * 16}deg) scale(${size})`;
      const slack = hand ? 10 : 60;
      line.setAttribute('d', `M${at.x} ${at.y}Q${(at.x + grip.x) / 2 + slack} ${(at.y + grip.y) / 2 + slack} ${grip.x} ${grip.y}`);
    };
    const climb = createProgress({ render, autoMs: AUTO_FLY_MS, onDone: () => cover.open(EXIT_MS) });
    onDrag(stage, {
      start(point) {
        hand = point;
        render(climb.value());
      },
      move({ x, y, dy }) {
        hand = { x, y };
        climb.add(Math.max(0, dy) / PULL_TO_FINISH);
        render(climb.value());
      },
      end() {
        hand = null;
        render(climb.value());
        climb.letGo();
      }
    });
    window.addEventListener('resize', () => render(climb.value()));
    stage.querySelector('[data-finish]').addEventListener('click', climb.finish);
  }

  start((ctx) => {
    all('[data-kite]').forEach((node) => node.append(kite(Number(node.dataset.kite))));
    document.querySelector('[data-events]').append(...ctx.events.map((event, index) => createEvent(event, index, ctx.config)));
    runDays(ctx, ['day', 'days'], ({ days, label }) => {
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label;
      showWeeks(days);
    });
    setupFlight(ctx.cover);
  });
})();
