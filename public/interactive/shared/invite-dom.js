/* Connects a template's markup to its config. Templates call InviteDom.start(setup). */
(function (root) {
  'use strict';

  const Core = root.InviteCore;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  /* The platform keeps this many characters of a food or access note. */
  const HOSTED_NOTE_LENGTH = 200;
  const LONG_LENGTH = 120;
  const LONG_TEXTS = ['greeting', 'closing'];
  const ANYONE = 'You and yours';
  const NOTE_PATH = 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0';
  const REVEAL_THRESHOLD = 0.2;
  const EDGE_LINE = '-4% 0px -96% 0px';
  const END_THRESHOLD = 0.9;
  const isReduced = root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isEmbedded = root.parent !== root;

  const all = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  function el(tag, props = {}, children = []) {
    const { class: className, text, ...attributes } = props;
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    Object.entries(attributes)
      .filter(([, value]) => value !== undefined && value !== false)
      .forEach(([name, value]) => node.setAttribute(name, value === true ? '' : value));
    node.append(...children.filter(Boolean));
    return node;
  }

  const readPath = (source, path) => path.split('.').reduce((value, key) => value?.[key], source);

  function bindText(view) {
    all('[data-text]').forEach((node) => {
      /* data-anyone: how this sentence addresses a guest whose link has no name in it. */
      const value = readPath(view, node.dataset.text) || node.dataset.anyone || (node.dataset.text === 'guest' && ANYONE);
      const isEmpty = !value;
      /* data-keep: the design's own words stay unless the couple wrote something. */
      if (isEmpty && 'keep' in node.dataset) return;
      /* A sentence built around one detail disappears with it. */
      (node.closest('[data-optional]') || node).hidden = isEmpty;
      if (!isEmpty) node.textContent = value;
      if (LONG_TEXTS.includes(node.dataset.text)) node.classList.toggle('is-long', String(value ?? '').length > LONG_LENGTH);
    });
  }

  function downloadCalendar(event, config) {
    const url = URL.createObjectURL(new Blob([Core.buildIcs(event, config)], { type: 'text/calendar' }));
    const link = el('a', { href: url, download: `${event.id || 'event'}.ics` });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const isHidden = (config, section) => (config.hide || []).includes(section);

  function eventActions(event, config) {
    const map = isHidden(config, 'map') ? '' : Core.mapUrl(event);
    const calendar = el('button', { type: 'button', class: 'action', text: 'Add to calendar' });
    calendar.addEventListener('click', () => downloadCalendar(event, config));
    return el('div', { class: 'actions' }, [
      map && el('a', { class: 'action', href: map, target: '_blank', rel: 'noopener noreferrer', text: 'Open map' }),
      calendar
    ]);
  }

  /* The usual details of an event, in order. Designs put their own artwork around them. */
  function eventBody(event, config) {
    return [
      el('p', { class: 'event__time', text: Core.eventWhen(event, config.timeZone).replace(/ (?=[ap]m$)/, '\u00a0') }),
      el('p', { class: 'event__place', text: Core.eventPlace(event) }),
      (event.dress || event.note) && el('div', { class: 'event__notes' }, [
        event.dress && el('p', { text: `Wear: ${event.dress}` }),
        event.note && el('p', { text: event.note })
      ]),
      eventActions(event, config)
    ];
  }

  function fillFamilies({ families = [] }) {
    all('[data-families]').forEach((node) => {
      node.hidden = families.length === 0;
      node.append(...families.map((family) => el('div', {}, [
        el('h3', { text: family.name }),
        el('p', { text: Core.familyLine(family) })
      ])));
    });
  }

  /* <p data-local-names="और"> shows both names in their own script, with that word between them if it matches. */
  function fillLocalNames(couple) {
    all('[data-local-names]').forEach((node) => {
      node.textContent = Core.localNames(couple, node.dataset.localNames);
      node.hidden = !node.textContent;
    });
  }

  const visibleLength = (text = '') => (root.Intl?.Segmenter ? Array.from(new Intl.Segmenter().segment(text)).length : text.length);

  /* Lets a stylesheet size [data-fit] type so the longest word of either name stays on one line. */
  function fitNames({ first, second, firstLocal, secondLocal }) {
    const words = `${first} ${second}`.split(/\s+/).map((word) => word.length);
    all('[data-fit]').forEach((node) => node.style.setProperty('--longest', Math.max(4, ...words)));
    all('[data-fit-local]').forEach((node) => node.style.setProperty('--longest', Math.max(3, visibleLength(firstLocal), visibleLength(secondLocal))));
  }

  function runCountdown(event, onTick) {
    const tick = () => {
      const left = Core.countdownTo(event, Date.now());
      onTick(left);
      if (left.isPast) clearInterval(timer);
    };
    const timer = setInterval(tick, 1000);
    tick();
  }

  /* Calls back with the number of days left whenever it changes. unit is ['day', 'days'], ['dawn', 'dawns'] and so on. */
  function runDays({ mainEvent, config }, unit, onChange) {
    let shown = '';
    runCountdown(mainEvent, ({ isPast }) => {
      const days = Math.max(0, Core.calendarDaysUntil(mainEvent.start, Date.now(), config.timeZone));
      const label = Core.daysLabel(days, isPast, unit);
      if (`${days} ${label}` === shown) return;
      shown = `${days} ${label}`;
      onChange({ days, label, isPast });
    });
  }

  /* On a platform the couple reads replies in a dashboard, so it needs a way to reach the guest. */
  function addHostedFields(form) {
    form.querySelector('[name=note]').closest('.field').before(el('label', { class: 'field' }, [
      el('span', { text: 'Phone or email' }),
      el('input', { name: 'contact', maxlength: 120, autocomplete: 'tel', autocapitalize: 'none', spellcheck: 'false' })
    ]));
    form.elements.note.maxLength = HOSTED_NOTE_LENGTH;
    form.append(el('input', { class: 'trap', name: 'website', tabindex: -1, autocomplete: 'off', 'aria-hidden': 'true' }));
    form.querySelector('[type=submit]').textContent = 'Send reply';
  }

  async function sendReply(endpoint, reply, form, status) {
    const submit = form.querySelector('[type=submit]');
    submit.disabled = true;
    status.textContent = 'Sending your reply…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Core.replyPayload(reply))
      });
      if (!response.ok) {
        const { error } = await response.json().catch(() => ({}));
        throw new Error(error || "Your reply couldn't be sent. Please try again.");
      }
      status.textContent = `Thank you, ${reply.name}. Your reply is with the couple.`;
      submit.hidden = true;
    } catch (error) {
      status.textContent = error instanceof TypeError ? 'You seem to be offline. Please try again.' : error.message;
      submit.disabled = false;
    }
  }

  function openWhatsapp(config, reply, status) {
    const url = Core.whatsappUrl(config.rsvp?.whatsapp, Core.rsvpMessage(config, reply));
    status.replaceChildren(
      'WhatsApp should now be open with your reply. Press send there to finish. ',
      el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', text: 'Open WhatsApp again' })
    );
    root.open(url, '_blank', 'noopener');
  }

  function bindRsvp(ctx) {
    const form = document.querySelector('[data-rsvp]');
    if (!form) return;
    const { host } = ctx.config;
    if (host) addHostedFields(form);
    const list = form.querySelector('[data-rsvp-events]');
    list.append(...ctx.events.map((event) => el('label', { class: 'check' }, [
      el('input', { type: 'checkbox', name: 'events', value: event.name, checked: true }),
      el('span', { text: event.name })
    ])));
    form.elements.name.value = ctx.params.guest;

    const details = all('[data-if-attending]', form);
    const syncAttendance = () => {
      const isComing = form.elements.attending.value === 'yes';
      details.forEach((node) => { node.hidden = !isComing; });
    };
    form.addEventListener('change', syncAttendance);
    syncAttendance();

    form.addEventListener('submit', (submitEvent) => {
      submitEvent.preventDefault();
      const data = new FormData(form);
      const text = (name) => String(data.get(name) || '').trim();
      const reply = {
        name: text('name'),
        attending: data.get('attending') === 'yes',
        count: data.get('count'),
        events: data.getAll('events'),
        note: text('note'),
        contact: text('contact'),
        website: text('website')
      };
      const status = form.querySelector('[data-rsvp-status]');
      const endpoint = Core.replyEndpoint(ctx.config.rsvp);
      if (endpoint) sendReply(endpoint, reply, form, status);
      else if (host) status.textContent = 'This is a preview. Guests can reply once the invitation is published.';
      else openWhatsapp(ctx.config, reply, status);
    });
  }

  function bindContacts({ config }) {
    const contacts = config.contacts || [];
    all('[data-contacts]').forEach((list) => {
      list.hidden = contacts.length === 0;
      list.append(...contacts.map((contact) => el('li', {}, [
        el('span', { text: [contact.name, contact.role].filter(Boolean).join(', ') }),
        /\d/.test(contact.phone || '') && el('a', { href: `tel:${String(contact.phone).replace(/[^\d+]/g, '')}`, text: contact.phone })
      ])));
    });
  }

  function bindPhotos({ config }) {
    const photos = (config.photos || []).map(Core.safeAsset).filter(Boolean);
    all('[data-photos]').forEach((section) => {
      section.hidden = photos.length === 0;
      section.querySelector('[data-photo-list]').append(...photos.map((src, index) => el('figure', { class: 'photo' }, [
        el('img', { src, alt: `${Core.coupleNames(config)}, photo ${index + 1}`, loading: 'lazy', width: 600, height: 750 })
      ])));
    });
  }

  function bindShare({ config, params }) {
    const title = Core.coupleNames(config);
    /* Drops the guest's own name so a forwarded link does not greet someone else by it. */
    const url = Core.guestLink(config.host?.shareUrl || root.location.href, '', params.events);
    all('[data-share]').forEach((button) => button.addEventListener('click', async () => {
      if (!navigator.share) {
        root.open(Core.whatsappUrl('', `${title}\n${url}`), '_blank', 'noopener');
        return;
      }
      try {
        await navigator.share({ title, url });
      } catch (error) {
        if (error.name !== 'AbortError') button.textContent = 'Sharing failed. Copy the link instead.';
      }
    }));
  }

  function createMusicButton() {
    const icon = document.createElementNS(SVG_NS, 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    icon.append(...[['note', NOTE_PATH], ['slash', 'M3 3l18 18']].map(([name, d]) => {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('class', `music__${name}`);
      path.setAttribute('d', d);
      return path;
    }));
    const button = el('button', { type: 'button', class: 'music' }, [icon]);
    const show = (isPlaying) => {
      button.setAttribute('aria-label', isPlaying ? 'Pause music' : 'Play music');
      button.classList.toggle('is-playing', isPlaying);
    };
    show(false);
    return { button, show };
  }

  function createMusic({ config }) {
    const src = Core.safeAsset(config.music);
    if (!src) return { play() {}, unlock() {} };
    const audio = new Audio(src);
    audio.loop = true;
    let isWanted = false;
    const { button, show } = createMusicButton();
    const play = () => audio.play().catch(() => show(false));
    audio.addEventListener('playing', () => show(true));
    audio.addEventListener('pause', () => show(false));
    audio.addEventListener('error', () => button.remove());
    button.addEventListener('click', () => (audio.paused ? play() : audio.pause()));
    /* Goes quiet while the guest is in WhatsApp or another tab, and picks up when they return. */
    let isAway = false;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && !audio.paused) {
        isAway = true;
        audio.pause();
      } else if (!document.hidden && isAway) {
        isAway = false;
        play();
      }
    });
    document.body.append(button);
    return {
      /* Phones only allow sound that starts from a touch, but the page opens a moment later.
         Starting and stopping it during the touch makes no noise and lets play() work afterwards. */
      unlock() {
        if (isWanted) {
          if (audio.paused) play();
          return;
        }
        audio.play().catch(() => { /* Expected: the pause below interrupts it. */ });
        audio.pause();
      },
      play() {
        isWanted = true;
        play();
      }
    };
  }

  function observeReveals() {
    const observer = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: REVEAL_THRESHOLD, rootMargin: '0px 0px -8% 0px' });
    all('[data-reveal]').forEach((node) => observer.observe(node));
  }

  /* Inside a platform this page is a frame, so the page around it has to do some things for it. */
  let hasHost = false;
  function tellHost(type, details = {}) {
    if (hasHost) root.parent.postMessage({ type: `invitation:${type}`, ...details }, root.location.origin);
  }

  function bindHost({ host }) {
    hasHost = Boolean(host) && isEmbedded;
    if (!hasHost || host.preview) return;
    const report = el('button', { type: 'button', text: 'Report this invitation' });
    report.addEventListener('click', () => tellHost('report'));
    document.querySelector('[data-main]').lastElementChild.append(el('p', { class: 'host' }, [
      el('a', { href: Core.safeUrl(host.homeUrl) || '/', target: '_top', text: `Made with ${host.name}` }),
      report
    ]));
  }

  function hideSections(config) {
    all('[data-section]').filter((node) => isHidden(config, node.dataset.section)).forEach((node) => { node.hidden = true; });
  }

  /* iPhone Safari fills the areas behind its clock and toolbar with the body's background colour.
     This matches it to the cover, then to the section on screen. Each style.css names those colours with --edge. */
  function matchBrowserEdges(cover) {
    const main = document.querySelector('[data-main]');
    const sections = Array.from(main.children);
    const last = sections[sections.length - 1];
    let current = sections[0];
    let isAtEnd = false;
    const paint = () => {
      const section = isAtEnd ? last : current;
      const color = getComputedStyle(main.inert ? cover : section).getPropertyValue('--edge').trim();
      document.body.style.backgroundColor = color;
      tellHost('edge', { color });
    };
    /* The page stops being inert at the moment the cover opens. */
    new MutationObserver(paint).observe(main, { attributes: true, attributeFilter: ['inert'] });
    const topLine = new IntersectionObserver((entries) => {
      current = entries.filter((entry) => entry.isIntersecting).pop()?.target || current;
      paint();
    }, { rootMargin: EDGE_LINE });
    sections.forEach((section) => topLine.observe(section));
    new IntersectionObserver((entries) => {
      isAtEnd = entries[entries.length - 1].intersectionRatio >= END_THRESHOLD;
      paint();
    }, { threshold: END_THRESHOLD }).observe(last);
  }

  /* The cover blocks the page until open() runs. exitMs is how long its exit animation lasts. */
  function createCover(music) {
    const cover = document.querySelector('[data-cover]');
    const main = document.querySelector('[data-main]');
    const page = document.documentElement;
    const finish = () => {
      cover.remove();
      page.classList.remove('is-sealed', 'is-opening');
    };
    const release = () => {
      main.inert = false;
      observeReveals();
    };
    let isOpen = false;
    page.classList.add('is-sealed');
    main.inert = true;
    /* iPhones accept a drag only as the finger goes down. Android accepts it only as the finger lifts. */
    ['pointerdown', 'pointerup', 'click'].forEach((type) => cover.addEventListener(type, music.unlock));

    return {
      element: cover,
      /* Used by links that ask to skip the opening. Call only once the page has been built. */
      skip() {
        isOpen = true;
        finish();
        release();
      },
      open(exitMs) {
        if (isOpen) return;
        isOpen = true;
        page.classList.add('is-opening');
        cover.classList.add('is-open');
        release();
        music.play();
        setTimeout(() => {
          finish();
          main.focus({ preventScroll: true });
        }, isReduced ? 200 : exitMs);
      }
    };
  }

  function showNotice(title, children) {
    document.documentElement.classList.remove('is-sealed');
    document.body.replaceChildren(el('main', { class: 'problem' }, [el('h1', { text: title }), ...children]));
  }

  const showProblems = (errors) => showNotice('This invitation needs a few details', [
    el('ul', {}, errors.map((text) => el('li', { text }))),
    el('p', { text: 'Fix these in config.js, or fill them in using the studio.' })
  ]);

  const showOldLink = (config) => showNotice('This link is out of date', [
    el('p', { text: `The plans have changed since it was sent. Please ask ${config.couple.first} or ${config.couple.second} for a new one.` })
  ]);

  function createContext() {
    const params = Core.parseHash(root.location.hash);
    const draft = isEmbedded && params.draft ? Core.decodeDraft(params.draft) : null;
    const own = Core.rollSample(root.INVITE_CONFIG, Date.now());
    const sample = isEmbedded && params.preview ? { ...own, host: { ...own?.host, preview: true } } : own;
    const config = draft ? { invocation: own?.invocation, ...draft } : sample;
    const errors = Core.validateConfig(config);
    if (errors.length > 0) return { errors };
    const events = Core.selectEvents(config.events, params.events);
    const mainEvent = events.find((event) => event.isMain) || events[events.length - 1];
    return { errors, config, params, events, mainEvent, isReduced };
  }

  /* Tells guard.js that every script arrived and ran. */
  const markReady = () => { document.documentElement.dataset.ready = 'true'; };

  function start(setup) {
    root.addEventListener('hashchange', () => root.location.reload());
    const ctx = createContext();
    if (ctx.errors.length > 0) {
      markReady();
      showProblems(ctx.errors);
      return;
    }
    const { config, params, events, mainEvent } = ctx;
    if (events.length === 0) {
      markReady();
      showOldLink(config);
      return;
    }
    const date = Core.dateParts(mainEvent.start, config.timeZone);
    document.title = `${Core.coupleNames(config)}: you're invited`;
    bindText({
      ...config,
      main: mainEvent,
      guest: params.guest,
      date: { ...date, long: `${date.weekday}, ${date.day} ${date.month} ${date.year}` }
    });
    fillLocalNames(config.couple);
    fitNames(config.couple);
    fillFamilies(config);
    hideSections(config);
    bindHost(config);
    bindRsvp(ctx);
    bindContacts(ctx);
    bindPhotos(ctx);
    bindShare(ctx);
    const cover = createCover(createMusic(ctx));
    setup({ ...ctx, date, cover });
    matchBrowserEdges(cover.element);
    if (params.skip) cover.skip();
    markReady();
  }

  root.InviteDom = { start, el, all, eventActions, eventBody, runCountdown, runDays, isReduced };
})(window);
