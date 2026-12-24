import test from 'node:test';
import assert from 'node:assert/strict';
import core from '../../public/interactive/shared/invite-core.js';

const EVENT = {
  id: 'wedding',
  name: 'Wedding, with dinner',
  start: '2027-02-14T18:30:00+05:30',
  durationHours: 3,
  venue: 'Amrai Farm',
  address: 'Mulshi Road, Pune',
  note: 'Bring shawls; it gets cold'
};
const CONFIG = {
  couple: { first: 'Ira', second: 'Vihaan' },
  timeZone: 'Asia/Kolkata',
  rsvp: { whatsapp: '+91 98000 00000' },
  events: [EVENT, { ...EVENT, id: 'mehendi', name: 'Mehendi', start: '2027-02-13T11:00:00+05:30' }]
};

test('parseHash reads the guest name, event list and flags', () => {
  const result = core.parseHash('#guest=Sharma+family&events=mehendi,wedding&skip=1');
  assert.equal(result.guest, 'Sharma family');
  assert.deepEqual(result.events, ['mehendi', 'wedding']);
  assert.equal(result.skip, true);
});

test('parseHash returns safe defaults for an empty hash and trims long names', () => {
  assert.deepEqual(core.parseHash(''), { guest: '', events: [], skip: false, preview: false, draft: '' });
  assert.equal(core.parseHash('#guest=' + 'a'.repeat(200)).guest.length, 60);
});

test('selectEvents sorts by time and keeps only invited events', () => {
  assert.deepEqual(core.selectEvents(CONFIG.events, []).map(e => e.id), ['mehendi', 'wedding']);
  assert.deepEqual(core.selectEvents(CONFIG.events, ['wedding']).map(e => e.id), ['wedding']);
});

test('selectEvents returns nothing when a link only names events that are gone', () => {
  assert.deepEqual(core.selectEvents(CONFIG.events, ['cancelled']), []);
  assert.deepEqual(core.selectEvents(CONFIG.events, ['cancelled', 'wedding']).map(e => e.id), ['wedding']);
});

test('calendarDaysUntil counts dates in the wedding time zone, not 24-hour blocks', () => {
  const start = '2027-01-24T07:30:00+05:30';
  const at = (iso) => core.calendarDaysUntil(start, Date.parse(iso), 'Asia/Kolkata');
  assert.equal(at('2027-01-23T20:00:00+05:30'), 1);
  assert.equal(at('2027-01-24T00:01:00+05:30'), 0);
  assert.equal(at('2027-01-24T22:00:00+05:30'), 0);
  assert.equal(at('2027-01-25T00:01:00+05:30'), -1);
  assert.equal(at('2027-01-23T19:00:00Z'), 0);
  assert.equal(at('2026-12-31T23:59:00+05:30'), 24);
});

test('selectEvents does not mutate its input', () => {
  const input = Object.freeze([...CONFIG.events]);
  core.selectEvents(input, []);
  assert.equal(input[0].id, 'wedding');
});

test('countdown splits the remaining time and stops at zero', () => {
  const target = Date.parse('2027-01-03T01:02:03Z');
  assert.deepEqual(core.countdown(target, Date.parse('2027-01-01T00:00:00Z')), {
    days: 2, hours: 1, minutes: 2, seconds: 3, isPast: false
  });
  assert.deepEqual(core.countdown(target, target + 1), {
    days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true
  });
});

test('dateParts reports the date in the wedding time zone, not the guest\'s', () => {
  const parts = core.dateParts('2027-02-14T00:30:00+05:30', 'Asia/Kolkata');
  assert.equal(parts.day, '14');
  assert.equal(parts.month, 'February');
  assert.equal(parts.weekday, 'Sunday');
  assert.match(parts.time, /12:30\s?am/i);
});

test('safeUrl accepts https only', () => {
  assert.equal(core.safeUrl('https://maps.example/x'), 'https://maps.example/x');
  for (const bad of ['javascript:alert(1)', 'http://x.y', 'data:text/html,x', '', null, 'nope']) {
    assert.equal(core.safeUrl(bad), '');
  }
});

test('safeAsset accepts relative files and https, and rejects everything else', () => {
  assert.equal(core.safeAsset('photos/one 1.jpg'), 'photos/one 1.jpg');
  assert.equal(core.safeAsset('https://x.y/a.jpg'), 'https://x.y/a.jpg');
  for (const bad of ['javascript:alert(1)', '//evil.example/a.jpg', 'data:image/svg+xml,x', undefined]) {
    assert.equal(core.safeAsset(bad), '');
  }
});

test('mapUrl prefers the given link and otherwise searches for the venue', () => {
  assert.equal(core.mapUrl({ ...EVENT, map: 'https://maps.app.goo.gl/abc' }), 'https://maps.app.goo.gl/abc');
  assert.match(core.mapUrl(EVENT), /query=Amrai%20Farm%2C%20Mulshi%20Road%2C%20Pune$/);
});

test('buildIcs writes UTC times and escapes punctuation', () => {
  const ics = core.buildIcs(EVENT, CONFIG);
  assert.match(ics, /DTSTART:20270214T130000Z/);
  assert.match(ics, /DTEND:20270214T160000Z/);
  assert.match(ics, /SUMMARY:Wedding\\, with dinner: Ira & Vihaan/);
  assert.match(ics, /shawls\\; it gets cold/);
  assert.ok(ics.split('\r\n').length > 8);
});

test('whatsappUrl strips formatting and falls back to the contact picker', () => {
  assert.equal(core.whatsappUrl('+91 98000 00000', 'Hi & bye'), 'https://wa.me/919800000000?text=Hi%20%26%20bye');
  assert.equal(core.whatsappUrl('', 'Hi'), 'https://wa.me/?text=Hi');
});

test('rsvpMessage covers acceptance and regrets', () => {
  const yes = core.rsvpMessage(CONFIG, { name: 'Asha', attending: true, count: 3, events: ['Mehendi'], note: 'No nuts' });
  assert.match(yes, /Ira & Vihaan/);
  assert.match(yes, /Asha/);
  assert.match(yes, /3 guests/);
  assert.match(yes, /Mehendi/);
  assert.match(yes, /No nuts/);
  const no = core.rsvpMessage(CONFIG, { name: 'Asha', attending: false, count: 3, events: ['Mehendi'], note: '' });
  assert.match(no, /can't make it/);
  assert.doesNotMatch(no, /Mehendi/);
});

test('validateConfig accepts good data and names each problem', () => {
  assert.deepEqual(core.validateConfig(CONFIG), []);
  const errors = core.validateConfig({ couple: { first: '' }, events: [{ name: 'X', start: 'soon' }] });
  assert.equal(errors.length, 3);
  assert.deepEqual(core.validateConfig(null), ['The invitation details are missing.']);
  assert.match(core.validateConfig({ ...CONFIG, events: [] })[0], /at least one event/);
});

test('drafts survive a round trip with non-Latin text, and bad drafts return null', () => {
  const draft = { couple: { first: 'इरा', second: 'زویا' } };
  assert.deepEqual(core.decodeDraft(core.encodeDraft(draft)), draft);
  assert.equal(core.decodeDraft('%%%'), null);
});

test('guestLink puts the guest name in the hash, which browsers never send to a server', () => {
  const link = core.guestLink('https://x.y/invite/?a=1#old', 'Sharma family', ['wedding']);
  assert.equal(link, 'https://x.y/invite/?a=1#guest=Sharma+family&events=wedding');
  assert.equal(core.guestLink('https://x.y/', '', []), 'https://x.y/');
});

test('moonPhase matches known new and full moons', () => {
  const newMoon = core.moonPhase(Date.parse('2024-04-08T18:21:00Z'));
  const fullMoon = core.moonPhase(Date.parse('2024-04-23T23:49:00Z'));
  assert.ok(newMoon.illumination < 0.03, String(newMoon.illumination));
  assert.ok(fullMoon.illumination > 0.97, String(fullMoon.illumination));
  assert.equal(fullMoon.name, 'full moon');
  assert.equal(newMoon.name, 'new moon');
});

/* Which side of centre the terminator passes, worked out from the arc flags. */
function terminatorSide(path) {
  const [, width, sweep] = path.match(/A([\d.]+) \d+ 0 0 ([01]) 0 -\d+Z$/);
  return Number(width) * (sweep === '0' ? 1 : -1);
}

test('moonPath lights the right side while waxing and the left while waning', () => {
  assert.match(core.moonPath(0.1, 50), /^M0 -50A50 50 0 0 1 /);
  assert.match(core.moonPath(0.9, 50), /^M0 -50A50 50 0 0 0 /);
});

test('moonPath draws crescents thin and gibbous moons fat', () => {
  assert.ok(terminatorSide(core.moonPath(0.1, 50)) > 0, 'waxing crescent stays right of centre');
  assert.ok(terminatorSide(core.moonPath(0.4, 50)) < 0, 'waxing gibbous passes left of centre');
  assert.ok(terminatorSide(core.moonPath(0.9, 50)) < 0, 'waning crescent stays left of centre');
  assert.ok(terminatorSide(core.moonPath(0.6, 50)) > 0, 'waning gibbous passes right of centre');
});

test('hijriDate converts using the Umm al-Qura calendar', () => {
  assert.match(core.hijriDate('2027-04-17T17:00:00+05:30', 'Asia/Kolkata'), /1448/);
});

test('eventDate leaves the time out when it has not been decided', () => {
  assert.equal(core.eventDate(EVENT, 'Asia/Kolkata').time, '6:30 pm');
  assert.equal(core.eventDate({ ...EVENT, timeTba: true }, 'Asia/Kolkata').time, '');
  assert.equal(core.eventDate({ ...EVENT, timeTba: true }, 'Asia/Kolkata').day, '14');
});

test('eventWhen reads as a sentence with or without a time', () => {
  assert.equal(core.eventWhen(EVENT, 'Asia/Kolkata'), 'Sunday 14 February, 6:30 pm');
  assert.equal(core.eventWhen({ ...EVENT, timeTba: true }, 'Asia/Kolkata'), 'Sunday 14 February');
});

test('familyLine joins whichever details were given', () => {
  assert.equal(core.familyLine({ relation: 'Son of', parents: 'Uma and S. Mani', from: 'Chennai' }), 'Son of Uma and S. Mani, Chennai');
  assert.equal(core.familyLine({ parents: 'Uma and S. Mani' }), 'Uma and S. Mani');
  assert.equal(core.familyLine({ from: 'Chennai' }), 'Chennai');
});

test('replyEndpoint only accepts the RSVP address of an invitation on this site', () => {
  assert.equal(core.replyEndpoint({ endpoint: '/api/public/invite/tara-and-rohan/rsvp' }), '/api/public/invite/tara-and-rohan/rsvp');
  ['https://evil.example/api/public/invite/x-y/rsvp', '//evil.example/rsvp', '/api/public/invite/../../auth/logout/rsvp', '/api/auth/logout', ''].forEach((endpoint) => {
    assert.equal(core.replyEndpoint({ endpoint }), '');
  });
  assert.equal(core.replyEndpoint(undefined), '');
});

test('replyPayload matches what the RSVP API accepts', () => {
  const reply = { name: 'Meera', attending: true, count: '3', events: ['Haldi', 'Wedding'], note: 'No nuts', contact: '98000', website: '' };
  assert.deepEqual(core.replyPayload(reply), {
    attending: 'yes', guestName: 'Meera', guestCount: 3, contact: '98000', dietary: 'No nuts', message: 'Coming to: Haldi, Wedding', website: ''
  });
  assert.deepEqual(core.replyPayload({ ...reply, attending: false }), {
    attending: 'no', guestName: 'Meera', guestCount: 1, contact: '98000', dietary: '', message: 'No nuts', website: ''
  });
});

test('replyPayload keeps a long list of events within the API limit', () => {
  const events = Array.from({ length: 12 }, (_, i) => `${i} ${'x'.repeat(78)}`);
  assert.ok(core.replyPayload({ name: 'A', attending: true, count: 1, events, note: '' }).message.length <= 600);
});

test('countdownTo treats an event with no set time as today until its day is over', () => {
  const event = { start: '2027-02-13T00:00:00+05:30', timeTba: true };
  const at = (iso, details = event) => {
    const { isPast, isToday } = core.countdownTo(details, Date.parse(iso));
    return { isPast, isToday };
  };
  assert.deepEqual(at('2027-02-12T23:00:00+05:30'), { isPast: false, isToday: false });
  assert.deepEqual(at('2027-02-13T09:00:00+05:30'), { isPast: false, isToday: true });
  assert.deepEqual(at('2027-02-14T00:00:00+05:30'), { isPast: true, isToday: false });
  assert.deepEqual(at('2027-02-13T09:00:00+05:30', { ...event, timeTba: false }), { isPast: true, isToday: false });
});

test('daysLabel covers the days before, the day itself and after', () => {
  assert.equal(core.daysLabel(5, false, ['day', 'days']), 'days to go');
  assert.equal(core.daysLabel(1, false, ['day', 'days']), 'day to go');
  assert.equal(core.daysLabel(0, false, ['day', 'days']), 'days to go. It’s today!');
  assert.equal(core.daysLabel(0, true, ['day', 'days']), 'days to go. It has begun!');
});

const SAMPLE = {
  isSample: true,
  events: [
    { id: 'a', name: 'A', start: '2027-01-14T10:00:00+05:30' },
    { id: 'b', name: 'B', start: '2027-01-16T17:30:00+05:30', isMain: true }
  ]
};

test('rollSample leaves dates alone until the last sample event is over', () => {
  assert.equal(core.rollSample(SAMPLE, Date.parse('2027-01-15T00:00:00Z')), SAMPLE);
});

test('rollSample moves a finished sample ahead by whole weeks, keeping gaps and weekdays', () => {
  const rolled = core.rollSample(SAMPLE, Date.parse('2028-06-01T00:00:00Z'));
  const [first, second] = rolled.events.map((event) => Date.parse(event.start));
  assert.ok(first > Date.parse('2028-06-01T00:00:00Z'));
  assert.equal(second - first, Date.parse(SAMPLE.events[1].start) - Date.parse(SAMPLE.events[0].start));
  assert.equal(new Date(first).getUTCDay(), new Date(SAMPLE.events[0].start).getUTCDay());
  assert.equal(SAMPLE.events[0].start, '2027-01-14T10:00:00+05:30');
});

test('rollSample never touches real details', () => {
  const real = { ...SAMPLE, isSample: undefined };
  assert.equal(core.rollSample(real, Date.parse('2030-01-01T00:00:00Z')), real);
});

test('an event with no time yet goes in the calendar as a whole day', () => {
  const ics = core.buildIcs({ id: 'mehndi', name: 'Mehndi', start: '2027-02-13T00:00:00+05:30', timeTba: true }, { couple: { first: 'A', second: 'B' }, timeZone: 'Asia/Kolkata' });
  assert.match(ics, /DTSTART;VALUE=DATE:20270213\r\n/);
  assert.match(ics, /DTEND;VALUE=DATE:20270214\r\n/);
});

test('the preview mark is read from the address', () => {
  assert.equal(core.parseHash('#preview=1').preview, true);
  assert.equal(core.parseHash('#guest=Asha').preview, false);
});

test('names in their own script are joined by a word only when it is written the same way', () => {
  assert.equal(core.localNames({ firstLocal: 'रिया', secondLocal: 'आर्यन' }, 'और'), 'रिया और आर्यन');
  assert.equal(core.localNames({ firstLocal: 'रिया', secondLocal: 'आर्यन' }, 'અને'), 'रिया & आर्यन');
  assert.equal(core.localNames({ firstLocal: 'زویا', secondLocal: 'سمیر' }, 'و'), 'زویا و سمیر');
  assert.equal(core.localNames({ firstLocal: 'நிலா', secondLocal: 'आर्यन' }, 'और'), 'நிலா & आर्यन');
  assert.equal(core.localNames({ firstLocal: 'रिया', secondLocal: '' }, 'और'), 'रिया');
  assert.equal(core.localNames({}, 'और'), '');
});
