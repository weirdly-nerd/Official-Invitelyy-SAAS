(function () {
  'use strict';

  const { start, el, eventBody, runDays } = window.InviteDom;
  const { svg, createProgress, onDrag, clamp } = window.InviteStage;
  const Core = window.InviteCore;
  const INKS = ['#b3322c', '#1f6b4f', '#8a4b12', '#5a2f7a', '#1f4f8f'];
  const DRAG_SPAN = 0.62;
  const AUTO_OPEN_MS = 2200;
  const EXIT_MS = 1300;
  const HALF_TURN = 180;

  /* Two birds sharing a branch, drawn as a stamp picture. */
  function birds(ink) {
    return svg('svg', { class: 'stamp__art', viewBox: '0 0 120 90' }, [
      svg('path', { d: 'M4 70Q60 58 116 72', fill: 'none', stroke: ink, 'stroke-width': 4, 'stroke-linecap': 'round' }),
      svg('path', { d: 'M22 72q-9-10-2-20M92 72q12-8 8-20', fill: 'none', stroke: ink, 'stroke-width': 3 }),
      svg('path', { d: 'M56 40q-2-14-14-14-14 0-16 16l-14 20q14 2 26-3 17-5 18-19l8-2z', fill: ink }),
      svg('path', { d: 'M64 40q2-14 14-14 14 0 16 16l14 20q-14 2-26-3-17-5-18-19l-8-2z', fill: ink, opacity: 0.72 }),
      svg('circle', { cx: 46, cy: 36, r: 2.6, fill: '#fff' }), svg('circle', { cx: 74, cy: 36, r: 2.6, fill: '#fff' })
    ]);
  }

  /* A round cancellation mark with words set around it, and wavy lines trailing off. */
  function postmark(id, words, middle) {
    return svg('svg', { class: 'postmark', viewBox: '0 0 230 130' }, [
      svg('defs', {}, [svg('path', { id, d: 'M65 65m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0' })]),
      svg('circle', { cx: 65, cy: 65, r: 60 }), svg('circle', { cx: 65, cy: 65, r: 36 }),
      svg('path', { d: 'M126 38q12-9 25 0t25 0 25 0 25 0M127 56q12-9 25 0t25 0 25 0 25 0M127 74q12-9 25 0t25 0 25 0 25 0M126 92q12-9 25 0t25 0 25 0 25 0' }),
      svg('text', { class: 'postmark__ring' }, [svg('textPath', { href: `#${id}`, textLength: 268, lengthAdjust: 'spacingAndGlyphs' }, [words])]),
      svg('text', { class: 'postmark__day', x: 65, y: 63 }, [middle[0]]),
      svg('text', { class: 'postmark__month', x: 65, y: 82 }, [middle[1]])
    ]);
  }

  function dateMark(id, words, event, timeZone) {
    const date = Core.dateParts(event.start, timeZone);
    return postmark(id, words, [date.day, `${date.monthShort} ${date.year.slice(-2)}`]);
  }

  function createEvent(event, index, config) {
    const stamp = el('div', { class: 'stamp' }, [
      el('div', { class: 'stamp__face' }, [
        event.localName && el('p', { class: 'stamp__local', lang: 'hi', text: event.localName }),
        birds('#fff'),
        el('p', { class: 'stamp__value', text: String(index + 1) })
      ])
    ]);
    stamp.style.setProperty('--stamp', INKS[index % INKS.length]);
    return el('li', { class: 'event', 'data-reveal': true }, [
      el('div', { class: 'event__stamp', 'aria-hidden': 'true' }, [stamp, dateMark(`mark-${index}`, `${event.name} • ${event.name} • `, event, config.timeZone)]),
      el('div', {}, [el('h3', { text: event.name }), ...eventBody(event, config)])
    ]);
  }

  function setupLetter(cover) {
    const stage = cover.element;
    const letter = stage.querySelector('[data-letter]');
    const unfold = createProgress({
      autoMs: AUTO_OPEN_MS,
      onDone: () => cover.open(EXIT_MS),
      render(open) {
        letter.style.setProperty('--front', `${clamp(open / 0.55) * HALF_TURN}deg`);
        letter.style.setProperty('--low', `${clamp((open - 0.45) / 0.55) * HALF_TURN}deg`);
        letter.classList.toggle('is-low-free', open > 0.45);
      }
    });
    onDrag(stage, { move: ({ dy }) => unfold.add(-dy / (window.innerHeight * DRAG_SPAN)), end: unfold.letGo });
    stage.querySelector('[data-finish]').addEventListener('click', unfold.finish);
  }

  start((ctx) => {
    const { config, mainEvent, events, cover } = ctx;
    const heroStamp = el('div', { class: 'stamp' }, [el('div', { class: 'stamp__face' }, [birds('#fff')])]);
    document.querySelector('[data-hero-stamp]').append(heroStamp, dateMark('mark-hero', 'Save the date • Save the date • ', mainEvent, config.timeZone));
    document.querySelector('[data-front-stamp]').append(el('div', { class: 'stamp__face' }, [birds('#fff')]));
    document.querySelector('[data-events]').append(...events.map((event, index) => createEvent(event, index, config)));
    runDays(ctx, ['day', 'days'], ({ days, label }) => {
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label;
    });
    setupLetter(cover);
  });
})();
