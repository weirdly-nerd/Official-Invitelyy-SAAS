/* Pure logic shared by every template. No DOM access, so it can be unit tested in Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.InviteCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SECOND = 1000;
  const MINUTE = 60 * SECOND;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;
  const MAX_GUEST_LENGTH = 60;
  const DEFAULT_TIME_ZONE = 'Asia/Kolkata';
  const DEFAULT_DURATION_HOURS = 3;
  const SYNODIC_MONTH_DAYS = 29.530588853;
  const REPLY_ENDPOINT = /^\/api\/public\/invite\/[a-z0-9-]{3,60}\/rsvp$/;
  const SAMPLE_CYCLE = 52 * 7 * 24 * 60 * 60 * 1000;
  const MAX_DIETARY_LENGTH = 200;
  const MAX_MESSAGE_LENGTH = 600;
  const REFERENCE_NEW_MOON = Date.parse('2000-01-06T18:14:00Z');

  function parseHash(hash) {
    const params = new URLSearchParams(String(hash || '').replace(/^#/, ''));
    return {
      guest: (params.get('guest') || '').trim().slice(0, MAX_GUEST_LENGTH),
      events: (params.get('events') || '').split(',').map((id) => id.trim()).filter(Boolean),
      skip: params.get('skip') === '1',
      preview: params.get('preview') === '1',
      draft: params.get('draft') || ''
    };
  }

  /* An empty result means the link only names events that no longer exist. */
  function selectEvents(events, invitedIds) {
    const sorted = [...events].sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
    return invitedIds.length > 0 ? sorted.filter((event) => invitedIds.includes(event.id)) : sorted;
  }

  function countdown(targetMs, nowMs) {
    const left = Math.max(0, targetMs - nowMs);
    return {
      days: Math.floor(left / DAY),
      hours: Math.floor((left % DAY) / HOUR),
      minutes: Math.floor((left % HOUR) / MINUTE),
      seconds: Math.floor((left % MINUTE) / SECOND),
      isPast: targetMs <= nowMs
    };
  }

  /* An event with no set time has only a day, so it is not past until that day is over. */
  function countdownTo({ start, timeTba }, nowMs) {
    const startMs = Date.parse(start);
    const left = countdown(startMs, nowMs);
    const isPast = timeTba ? startMs + DAY <= nowMs : left.isPast;
    return { ...left, isPast, isToday: left.isPast && !isPast };
  }

  function calendarDay(ms, timeZone) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone || DEFAULT_TIME_ZONE, year: 'numeric', month: 'numeric', day: 'numeric'
    }).formatToParts(new Date(ms));
    const read = (type) => Number(parts.find((part) => part.type === type).value);
    return Date.UTC(read('year'), read('month') - 1, read('day')) / DAY;
  }

  /* 0 on the day itself, 1 the evening before, negative afterwards. */
  const calendarDaysUntil = (iso, nowMs, timeZone) => calendarDay(Date.parse(iso), timeZone) - calendarDay(nowMs, timeZone);

  function dateParts(iso, timeZone) {
    const date = new Date(iso);
    const zone = timeZone || DEFAULT_TIME_ZONE;
    const format = (options) => new Intl.DateTimeFormat('en-IN', { timeZone: zone, ...options }).format(date);
    return {
      day: format({ day: 'numeric' }),
      weekday: format({ weekday: 'long' }),
      month: format({ month: 'long' }),
      monthShort: format({ month: 'short' }),
      year: format({ year: 'numeric' }),
      time: format({ hour: 'numeric', minute: '2-digit', hour12: true })
    };
  }

  /* timeTba marks an event whose date is known but whose time is not. */
  function eventDate(event, timeZone) {
    const parts = dateParts(event.start, timeZone);
    return event.timeTba ? { ...parts, time: '' } : parts;
  }

  function eventWhen(event, timeZone) {
    const date = eventDate(event, timeZone);
    return [`${date.weekday} ${date.day} ${date.month}`, date.time].filter(Boolean).join(', ');
  }

  const eventPlace = (event) => [event.venue, event.address].filter(Boolean).join(', ');

  function familyLine({ relation, parents, from }) {
    return [[relation, parents].filter(Boolean).join(' '), from].filter(Boolean).join(', ');
  }

  function daysLabel(days, isPast, [one, many]) {
    if (days > 0) return `${days === 1 ? one : many} to go`;
    return `${many} to go. ${isPast ? 'It has begun!' : 'It’s today!'}`;
  }

  function safeUrl(value) {
    try {
      const url = new URL(String(value));
      return url.protocol === 'https:' ? url.href : '';
    } catch {
      return '';
    }
  }

  function safeAsset(value) {
    const text = String(value ?? '').trim();
    if (!text) return '';
    if (/^[a-z][a-z0-9+.-]*:/i.test(text)) return safeUrl(text);
    return text.startsWith('//') || text.startsWith('\\') ? '' : text;
  }

  function mapUrl(event) {
    const given = safeUrl(event.map);
    if (given) return given;
    const place = eventPlace(event);
    return place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}` : '';
  }

  const SCRIPTS = ['Devanagari', 'Gujarati', 'Gurmukhi', 'Bengali', 'Oriya', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Arabic', 'Latin'];
  const scriptOf = (text) => SCRIPTS.find((script) => new RegExp(`\\p{Script=${script}}`, 'u').test(text)) || '';
  const isSameScript = (...texts) => new Set(texts.map(scriptOf)).size === 1;

  /* Joins the two names with the design's own word for "and", or with & when the names are in another script. */
  function localNames({ firstLocal = '', secondLocal = '' }, joiner) {
    const names = [firstLocal, secondLocal].filter(Boolean);
    return names.join(isSameScript(joiner, ...names) ? ` ${joiner} ` : ' & ');
  }

  const coupleNames = (config) => `${config.couple.first} & ${config.couple.second}`;
  const icsText = (value) => String(value || '').replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
  const icsDate = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');

  function icsTimes(event, timeZone) {
    const start = Date.parse(event.start);
    if (event.timeTba) {
      const day = calendarDay(start, timeZone) * DAY;
      return [`DTSTART;VALUE=DATE:${icsDate(day).slice(0, 8)}`, `DTEND;VALUE=DATE:${icsDate(day + DAY).slice(0, 8)}`];
    }
    const end = start + (Number(event.durationHours) || DEFAULT_DURATION_HOURS) * HOUR;
    return [`DTSTART:${icsDate(start)}`, `DTEND:${icsDate(end)}`];
  }

  function buildIcs(event, config) {
    const start = Date.parse(event.start);
    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Invitation Templates//EN',
      'BEGIN:VEVENT',
      `UID:${icsText(event.id)}-${start}@invitation`,
      `DTSTAMP:${icsDate(start)}`,
      ...icsTimes(event, config.timeZone),
      `SUMMARY:${icsText(`${event.name}: ${coupleNames(config)}`)}`,
      `LOCATION:${icsText(eventPlace(event))}`,
      `DESCRIPTION:${icsText([event.dress && `Wear: ${event.dress}`, event.note].filter(Boolean).join('\n'))}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
  }

  function whatsappUrl(phone, text) {
    const digits = String(phone || '').replace(/\D/g, '');
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }

  function rsvpMessage(config, reply) {
    const heading = `RSVP for ${coupleNames(config)}`;
    const note = reply.note ? [`Note: ${reply.note}`] : [];
    if (!reply.attending) {
      return [heading, `${reply.name} can't make it, and sends love.`, ...note].join('\n');
    }
    const guests = `${reply.count} ${Number(reply.count) === 1 ? 'guest' : 'guests'}`;
    const events = reply.events.length > 0 ? [`Coming to: ${reply.events.join(', ')}`] : [];
    return [heading, `${reply.name} is coming, ${guests}.`, ...events, ...note].join('\n');
  }

  /* On a platform, replies go to its own API. Anything but that one address on this site is refused. */
  function replyEndpoint(rsvp) {
    const endpoint = String(rsvp?.endpoint || '');
    return REPLY_ENDPOINT.test(endpoint) ? endpoint : '';
  }

  function replyPayload(reply) {
    const events = reply.attending && reply.events.length > 0 ? `Coming to: ${reply.events.join(', ')}` : '';
    const message = reply.attending ? events : reply.note || '';
    return {
      attending: reply.attending ? 'yes' : 'no',
      guestName: reply.name,
      guestCount: reply.attending ? Number(reply.count) || 1 : 1,
      contact: reply.contact || '',
      dietary: reply.attending ? (reply.note || '').slice(0, MAX_DIETARY_LENGTH) : '',
      message: message.length > MAX_MESSAGE_LENGTH ? `${message.slice(0, MAX_MESSAGE_LENGTH - 3)}...` : message,
      website: reply.website || ''
    };
  }

  /* Sample dates move on by whole weeks once they are over, so a preview never shows a finished wedding. */
  function rollSample(config, now) {
    if (!config?.isSample || !config.events?.length) return config;
    const starts = config.events.map((event) => Date.parse(event.start));
    if (Math.max(...starts) + DAY > now) return config;
    const jump = Math.ceil((now + DAY - Math.min(...starts)) / SAMPLE_CYCLE) * SAMPLE_CYCLE;
    return { ...config, events: config.events.map((event, i) => ({ ...event, start: new Date(starts[i] + jump).toISOString() })) };
  }

  function validateConfig(config) {
    if (!config || typeof config !== 'object') return ['The invitation details are missing.'];
    const couple = config.couple || {};
    const events = Array.isArray(config.events) ? config.events : [];
    const nameErrors = [
      !couple.first && 'Add the first name of the couple.',
      !couple.second && 'Add the second name of the couple.'
    ];
    const eventErrors = events.length === 0
      ? ['Add at least one event.']
      : events.map((event, index) => {
        if (!event.name) return `Event ${index + 1} needs a name.`;
        return Number.isNaN(Date.parse(event.start)) && `"${event.name}" needs a valid date and time.`;
      });
    return [...nameErrors, ...eventErrors].filter(Boolean);
  }

  function encodeDraft(config) {
    const bytes = new TextEncoder().encode(JSON.stringify(config));
    const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeDraft(text) {
    try {
      const binary = atob(String(text).replace(/-/g, '+').replace(/_/g, '/'));
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return null;
    }
  }

  function guestLink(baseUrl, guest, eventIds) {
    const base = String(baseUrl).split('#')[0];
    const params = new URLSearchParams();
    if (guest) params.set('guest', guest);
    const query = params.toString();
    const events = eventIds.length > 0 ? `events=${eventIds.map(encodeURIComponent).join(',')}` : '';
    const hash = [query, events].filter(Boolean).join('&');
    return hash ? `${base}#${hash}` : base;
  }

  function moonName(age) {
    const names = ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous',
      'full moon', 'waning gibbous', 'last quarter', 'waning crescent'];
    return names[Math.round(age * names.length) % names.length];
  }

  /* phase runs 0 (new) to 0.5 (full) to 1 (new again). Accurate to about half a day. */
  function moonPhase(ms) {
    const cycles = (ms - REFERENCE_NEW_MOON) / DAY / SYNODIC_MONTH_DAYS;
    const phase = ((cycles % 1) + 1) % 1;
    return {
      phase,
      illumination: (1 - Math.cos(2 * Math.PI * phase)) / 2,
      name: moonName(phase)
    };
  }

  /* Outline of the sunlit part of the moon, centred on 0,0, as seen from the northern hemisphere. */
  function moonPath(phase, radius) {
    const isWaxing = phase <= 0.5;
    const bulge = Math.cos(2 * Math.PI * phase);
    const isCrescent = bulge > 0;
    const limbSweep = isWaxing ? 1 : 0;
    const terminatorSweep = isCrescent === isWaxing ? 0 : 1;
    const width = (Math.abs(bulge) * radius).toFixed(2);
    return `M0 ${-radius}A${radius} ${radius} 0 0 ${limbSweep} 0 ${radius}A${width} ${radius} 0 0 ${terminatorSweep} 0 ${-radius}Z`;
  }

  function hijriDate(iso, timeZone) {
    return new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura', {
      timeZone: timeZone || DEFAULT_TIME_ZONE, day: 'numeric', month: 'long', year: 'numeric'
    }).format(new Date(iso));
  }

  return {
    DAY, parseHash, selectEvents, countdown, countdownTo, calendarDaysUntil, dateParts, eventDate, eventWhen, eventPlace, familyLine, daysLabel,
    replyEndpoint, replyPayload, rollSample, safeUrl, safeAsset, mapUrl, coupleNames, localNames, isSameScript,
    buildIcs, whatsappUrl, rsvpMessage, validateConfig, encodeDraft, decodeDraft, guestLink, moonPhase, moonPath, hijriDate
  };
});
