(function () {
  'use strict';

  const { start, el, eventBody, runDays } = window.InviteDom;
  const { createProgress, onDrag, fitCanvas, clamp } = window.InviteStage;
  const COUNT_FROM = 5;
  const TURNS_TO_FINISH = 3;
  const AUTO_ROLL_MS = 3600;
  const EXIT_MS = 700;
  const FULL_TURN = Math.PI * 2;
  const GRAIN = 26;

  /* An Academy-style leader: cross hairs, two rings, a sweeping hand and a number. */
  function drawLeader(context, width, height, { rolled, jitter }) {
    const sweep = (rolled * COUNT_FROM) % 1;
    const number = Math.max(1, COUNT_FROM - Math.floor(rolled * COUNT_FROM));
    const x = width / 2 + jitter() * 1.6;
    const y = height * 0.36 + jitter() * 1.6;
    const radius = Math.min(width * 0.4, height * 0.27);
    context.fillStyle = '#b9b2a2';
    context.fillRect(0, 0, width, height);
    context.fillStyle = 'rgba(24,20,16,.42)';
    context.beginPath();
    context.moveTo(x, y);
    context.arc(x, y, Math.hypot(width, height), -Math.PI / 2, -Math.PI / 2 + sweep * FULL_TURN);
    context.fill();
    context.strokeStyle = '#191512';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
    context.strokeStyle = '#fbf7ec';
    context.lineWidth = 5;
    [1, 0.86].forEach((share) => {
      context.beginPath();
      context.arc(x, y, radius * share, 0, FULL_TURN);
      context.stroke();
    });
    context.fillStyle = '#191512';
    context.font = `400 ${radius * 1.35}px Limelight, serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(String(number), x, y + radius * 0.08);
    context.fillStyle = 'rgba(20,16,12,.55)';
    Array.from({ length: GRAIN }, () => context.fillRect((jitter() + 0.5) * width, (jitter() + 0.5) * height, 1 + Math.abs(jitter()) * 3, 1 + Math.abs(jitter()) * 5));
    context.fillStyle = 'rgba(255,255,255,.5)';
    context.fillRect((jitter() + 0.5) * width, 0, 1, height);
  }

  function setupProjector(cover) {
    const canvas = cover.element.querySelector('[data-leader]');
    const crank = cover.element.querySelector('[data-crank]');
    const handle = cover.element.querySelector('[data-handle]');
    const state = { rolled: 0, jitter: () => 0 };
    const redraw = fitCanvas(canvas, (context, width, height) => drawLeader(context, width, height, state));
    const roll = createProgress({
      autoMs: AUTO_ROLL_MS,
      finishAt: 0.8,
      onDone: () => cover.open(EXIT_MS),
      render(value) {
        state.rolled = Math.min(value, 0.9999);
        state.jitter = () => Math.random() - 0.5;
        handle.setAttribute('transform', `rotate(${value * TURNS_TO_FINISH * 360})`);
        redraw();
      }
    });
    onDrag(cover.element, {
      move({ x, y, from }) {
        const box = crank.getBoundingClientRect();
        const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        const angle = (point) => Math.atan2(point.y - middle.y, point.x - middle.x);
        const turn = ((angle({ x, y }) - angle(from) + Math.PI * 3) % FULL_TURN) - Math.PI;
        /* Either direction works. Nobody should have to guess which way a projector turns. */
        roll.add(clamp(Math.abs(turn), 0, 0.9) / (FULL_TURN * TURNS_TO_FINISH));
      },
      end: roll.letGo
    });
    document.fonts.load('400 100px Limelight').then(redraw).catch(() => {});
    cover.element.querySelector('[data-finish]').addEventListener('click', roll.finish);
  }

  function createEvent(event, index, config) {
    return el('li', { class: 'event' }, [
      el('div', { class: 'event__frame' }, [
        el('p', { class: 'event__reel', text: `Reel ${index + 1}` }),
        el('h2', { text: event.name }),
        event.localName && el('p', { class: 'event__local', lang: 'hi', text: event.localName }),
        ...eventBody(event, config)
      ])
    ]);
  }

  start((ctx) => {
    document.querySelector('[data-events]').append(...ctx.events.map((event, index) => createEvent(event, index, ctx.config)));
    runDays(ctx, ['day', 'days'], ({ days, label }) => {
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label;
    });
    setupProjector(ctx.cover);
  });
})();
