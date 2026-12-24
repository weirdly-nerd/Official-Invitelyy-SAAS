(function () {
  'use strict';

  const { start, el, eventBody, runDays } = window.InviteDom;
  const { svg, createSteps, onDrag, animate, seeded, isReduced } = window.InviteStage;
  const { wake, pluck } = window.SaatSurPluck;
  const SARGAM = ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि'];
  const MOVEMENTS = ['Alaap', 'Jor', 'Jhala', 'Dhun'];
  const TEENTAAL = 'धा धिं धिं धा धा धिं धिं धा धा तिं तिं ता ता धिं धिं धा'.split(' ');
  const FRETS = 9;
  const EXIT_MS = 1100;
  const TUNE_LENGTH = 12;
  const BEAT_SECONDS = 0.26;

  /* A string bows out and settles. Each design element redraws only while something is moving. */
  function wave(at, length, swing, isUpright) {
    const middle = length / 2;
    return isUpright ? `M${at} 0Q${at + swing} ${middle} ${at} ${length}` : `M0 ${at}Q${middle} ${at + swing} ${length} ${at}`;
  }

  function setupNeck(cover) {
    const neck = cover.element.querySelector('[data-neck]');
    const strings = SARGAM.map((name, index) => {
      const path = svg('path', { d: wave(20, 1000, 0, true), 'stroke-width': 5.4 - index * 0.55 });
      const node = el('div', { class: 'neck__string' }, [
        svg('svg', { viewBox: '0 0 40 1000', preserveAspectRatio: 'none' }, [path]),
        el('b', { lang: 'hi', text: name })
      ]);
      return { path, node, pluckedAt: -Infinity };
    });
    const frets = Array.from({ length: FRETS }, () => el('i', { class: 'neck__fret' }));
    neck.append(el('div', { class: 'neck__frets' }, frets), ...strings.map(({ node }) => node));

    const sound = (index) => {
      strings[index].pluckedAt = performance.now() / 1000;
      strings[index].node.classList.add('is-tuned');
      pluck(index);
    };
    const steps = createSteps({ total: strings.length, apply: sound, onDone: () => cover.open(EXIT_MS), settleMs: 1100, gapMs: 230 });
    const touch = (index) => {
      if (steps.isTaken(index)) sound(index);
      else steps.take(index);
    };
    const nearest = (x) => Math.min(strings.length - 1, Math.max(0, Math.floor((x / window.innerWidth) * strings.length)));
    let last = -1;
    const reach = (x) => {
      const index = nearest(x);
      if (index === last) return;
      const step = Math.sign(index - last);
      /* A fast swipe can skip past strings between two events, so play every one it crossed. */
      for (let i = last < 0 ? index : last + step; i !== index + (step || 1); i += step || 1) {
        touch(i);
        if (last < 0) break;
      }
      last = index;
    };
    ['pointerdown', 'pointerup'].forEach((type) => cover.element.addEventListener(type, wake));
    onDrag(cover.element, { start: ({ x }) => { last = -1; reach(x); }, move: ({ x }) => reach(x) });
    animate(neck, (time) => strings.forEach(({ path, pluckedAt }) => {
      const age = time - pluckedAt;
      const swing = age < 2 && !isReduced ? Math.sin(age * 70) * 34 * Math.exp(-age * 3) : 0;
      path.setAttribute('d', wave(20, 1000, swing, true));
    }));
    cover.element.querySelector('[data-finish]').addEventListener('click', () => {
      wake();
      steps.finish();
    });
  }

  function setupHero() {
    const node = document.querySelector('[data-hero-strings]');
    const paths = SARGAM.map((_, index) => svg('path', { 'stroke-width': 3.6 - index * 0.36 }));
    node.append(svg('svg', { viewBox: '0 0 1000 700', preserveAspectRatio: 'none' }, paths));
    animate(node, (time) => paths.forEach((path, index) => {
      const swell = Math.max(0, Math.sin(time * 0.7 - index * 0.55)) ** 6;
      path.setAttribute('d', wave(50 + index * 100, 1000, Math.sin(time * 26 + index) * 46 * swell, false));
    }));
  }

  /* Each event has its own tune, worked out from its name, drawn on seven lines and playable. */
  function createTune(event) {
    const random = seeded(event.name);
    const notes = Array.from({ length: TUNE_LENGTH }).reduce((tune) => {
      const from = tune.length ? tune[tune.length - 1] : 0;
      return [...tune, Math.min(6, Math.max(0, from + Math.round(random() * 4 - 1.8)))];
    }, []);
    const at = (note, index) => ({ x: 28 + index * 31, y: 116 - note * 17 });
    const dots = notes.map((note, index) => {
      const { x, y } = at(note, index);
      return svg('circle', { cx: x, cy: y, r: 7 });
    });
    const line = notes.map((note, index) => at(note, index)).map(({ x, y }, i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
    const score = svg('svg', { class: 'tune__score', viewBox: '0 0 400 132', 'aria-hidden': 'true' }, [
      ...SARGAM.map((_, i) => svg('path', { class: 'tune__line', d: `M0 ${14 + i * 17}H400` })),
      svg('path', { class: 'tune__path', d: line }), ...dots
    ]);
    const button = el('button', { type: 'button', class: 'tune__play', text: 'Play its tune' });
    button.addEventListener('click', () => {
      wake();
      notes.forEach((note, index) => {
        pluck(note, index * BEAT_SECONDS);
        dots[index].animate([{ transform: 'scale(1)' }, { transform: 'scale(2)' }, { transform: 'scale(1)' }], { delay: index * BEAT_SECONDS * 1000, duration: 380 });
      });
    });
    return el('div', { class: 'tune' }, [score, button]);
  }

  function createEvent(event, index, config) {
    return el('li', { class: 'event' }, [
      el('div', { class: 'event__text' }, [
        el('p', { class: 'event__movement', text: MOVEMENTS[index] || `Part ${index + 1}` }),
        el('h2', {}, [event.name, event.localName && el('span', { lang: 'hi', text: event.localName })]),
        ...eventBody(event, config)
      ]),
      createTune(event)
    ]);
  }

  start((ctx) => {
    setupHero();
    document.querySelector('[data-events]').append(...ctx.events.map((event, index) => createEvent(event, index, ctx.config)));
    document.querySelector('[data-taal]').append(...TEENTAAL.map((bol, index) => {
      const beat = el('li', { text: bol });
      beat.style.animationDelay = `${index}s`;
      return beat;
    }));
    runDays(ctx, ['day', 'days'], ({ days, label }) => {
      document.querySelector('[data-days]').textContent = days;
      document.querySelector('[data-days-label]').textContent = label;
    });
    setupNeck(ctx.cover);
  });
})();
