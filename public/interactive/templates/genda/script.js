(function () {
  'use strict';

  const { start, el, eventBody, runDays } = window.InviteDom;
  const { svg, createProgress, onDrag, fitCanvas, animate, seeded, clamp } = window.InviteStage;
  const { sprites, bloom } = window.InviteMarigold;
  const Core = window.InviteCore;
  const SPRITE_PIXELS = 96;
  const DRAG_TO_OPEN = 1.5;
  const AUTO_OPEN_MS = 2300;
  const EXIT_MS = 900;
  const REACH = 90;
  const MAX_FLOWERS = 108;
  const PER_ROW = 9;

  const flowerSprites = sprites(SPRITE_PIXELS);
  const flowerSize = (width) => clamp(width / 13, 28, 46);

  function createStrings(width) {
    const size = flowerSize(width);
    const count = Math.ceil(width / (size * 0.84)) + 1;
    const random = seeded('curtain');
    return Array.from({ length: count }, (_, i) => ({
      x: (i / (count - 1)) * width, tone: i % 3, phase: random() * 6, drop: random() * size, push: 0
    }));
  }

  /* Strings hang from the top. Parted, they sweep to their own side and bunch there. */
  function drawCurtain(context, width, height, { strings, open, time }) {
    const size = flowerSize(width);
    strings.forEach((string) => {
      const side = string.x < width / 2 ? -1 : 1;
      const away = open * (width * 0.62 + size);
      for (let y = -string.drop; y < height + size; y += size * 0.78) {
        const fall = clamp(y / height);
        const sway = Math.sin(time * 1.1 + string.phase + fall * 2) * 7 * fall;
        const x = string.x + side * away * (0.35 + 0.65 * Math.sin(Math.min(1, fall * 1.4) * Math.PI / 2)) + sway + string.push * Math.sin(fall * Math.PI * 0.9);
        const tone = (string.tone + (Math.round((y + string.drop) / size) % 7 === 0 ? 1 : 0)) % flowerSprites.length;
        context.drawImage(flowerSprites[tone], x - size / 2, y - size / 2, size, size);
      }
    });
  }

  function setupCurtain(cover) {
    const canvas = cover.element.querySelector('[data-curtain]');
    const words = cover.element.querySelector('.cover__words');
    const state = { strings: [], open: 0, time: 0 };
    let finger = null;
    let lastWidth = 0;
    const redraw = fitCanvas(canvas, (context, width, height) => {
      if (width !== lastWidth) Object.assign(state, { strings: createStrings(width) });
      lastWidth = width;
      drawCurtain(context, width, height, state);
    });
    const open = createProgress({
      autoMs: AUTO_OPEN_MS,
      finishAt: 0.75,
      onDone: () => cover.open(EXIT_MS),
      render(value) {
        state.open = value;
        words.style.opacity = String(1 - clamp(value * 2.4));
        redraw();
      }
    });
    onDrag(cover.element, {
      start: (point) => { finger = point; },
      move({ x, y, dx }) {
        finger = { x, y };
        open.add(Math.abs(dx) / (window.innerWidth * DRAG_TO_OPEN));
      },
      end() {
        finger = null;
        open.letGo();
      }
    });
    animate(canvas, (time) => {
      state.time = time;
      state.strings = state.strings.map((string) => {
        const gap = finger ? string.x - finger.x : REACH;
        const target = Math.abs(gap) < REACH ? Math.sign(gap || 1) * (REACH - Math.abs(gap)) : 0;
        return { ...string, push: string.push + (target - string.push) * 0.16 };
      });
      redraw();
    });
    cover.element.querySelector('[data-finish]').addEventListener('click', open.finish);
  }

  /* The doorway garland: swags between hooks, with a string and a mango leaf at each. */
  function drawToran(context, width, height) {
    const size = flowerSize(width) * 0.8;
    const bays = Math.max(3, Math.round(width / 190));
    const bay = width / bays;
    const stamp = (x, y, tone) => context.drawImage(flowerSprites[tone % 3], x - size / 2, y - size / 2, size, size);
    const leaf = (x, y, turn) => {
      context.save();
      context.translate(x, y);
      context.rotate(turn);
      context.fillStyle = '#4c8a3c';
      context.beginPath();
      context.moveTo(0, 0);
      context.quadraticCurveTo(size * 0.62, size * 1.1, 0, size * 2.7);
      context.quadraticCurveTo(-size * 0.62, size * 1.1, 0, 0);
      context.fill();
      context.restore();
    };
    Array.from({ length: bays * 4 }, (_, i) => leaf((i + 0.5) * (bay / 4), size * 0.4, 0));
    Array.from({ length: bays }, (_, i) => {
      const beads = Math.round(bay / (size * 0.62));
      Array.from({ length: beads + 1 }, (__, b) => {
        const t = b / beads;
        stamp((i + t) * bay, size * 0.4 + Math.sin(t * Math.PI) * height * 0.32, i);
      });
    });
    Array.from({ length: bays + 1 }, (_, i) => {
      const drops = i % 2 === 0 ? 9 : 6;
      const room = Math.floor((height - size) / (size * 0.78));
      Array.from({ length: Math.min(drops, room) }, (__, d) => stamp(i * bay, size * (0.4 + d * 0.78), d === drops - 1 ? 2 : i + 1));
    });
  }

  /* One flower a day, threaded back and forth on a single string. */
  function showGarland(days) {
    const flowers = Math.min(days, MAX_FLOWERS);
    const at = (i) => {
      const row = Math.floor(i / PER_ROW);
      const column = row % 2 === 0 ? i % PER_ROW : PER_ROW - 1 - (i % PER_ROW);
      return { x: 60 + column * 60, y: 40 + row * 62 + Math.sin((column / (PER_ROW - 1)) * Math.PI) * 20 };
    };
    const points = Array.from({ length: flowers }, (_, i) => at(i));
    const rows = Math.max(1, Math.ceil(flowers / PER_ROW));
    const art = svg('svg', { viewBox: `0 0 600 ${rows * 62 + 50}` }, [
      svg('path', { d: points.map(({ x, y }, i) => `${i ? 'L' : 'M'}${x} ${y}`).join('') || 'M0 0', fill: 'none', stroke: '#8fae7c', 'stroke-width': 3 }),
      ...points.map(({ x, y }, i) => svg('image', { href: tonesAsUrls[i % 3], x: x - 34, y: y - 34, width: 68, height: 68 }))
    ]);
    document.querySelector('[data-garland]').replaceChildren(art);
    document.querySelector('[data-garland-label]').textContent = days > MAX_FLOWERS
      ? 'We have run out of string, so this is only the first 108.'
      : 'One marigold for every day left. We take one off each morning.';
  }
  const tonesAsUrls = flowerSprites.map((canvas) => canvas.toDataURL());

  function createEvent(event, index, config) {
    const date = Core.dateParts(event.start, config.timeZone);
    return el('li', { class: 'event', 'data-reveal': true }, [
      el('div', { class: 'event__flower' }, [
        bloom(event.id, index),
        el('p', { class: 'event__day' }, [el('b', { text: date.day }), el('span', { text: date.monthShort })])
      ]),
      el('div', { class: 'event__text' }, [
        event.localName && el('p', { class: 'event__local', lang: 'hi', text: event.localName }),
        el('h2', { text: event.name }),
        ...eventBody(event, config)
      ])
    ]);
  }

  start((ctx) => {
    fitCanvas(document.querySelector('[data-toran]'), drawToran);
    document.querySelector('[data-bloom]').append(bloom(Core.coupleNames(ctx.config)));
    document.querySelector('[data-events]').append(...ctx.events.map((event, index) => createEvent(event, index, ctx.config)));
    runDays(ctx, ['day', 'days'], ({ days, label }) => {
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label;
      showGarland(days);
    });
    setupCurtain(ctx.cover);
  });
})();
