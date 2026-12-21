export { ROYAL_BURGUNDY_CONFIG, TEMPLATES, TEMPLATE_MAP, getDefaultInvitationContent, DEFAULT_PREVIEW_WISHES } from '../../server/templates.js';

const DATE_FORMATS = {
  long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
  medium: { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' },
  short: { day: 'numeric', month: 'short', year: 'numeric' },
  dayMonth: { day: 'numeric', month: 'short' }
};

export function formatDate(value, style = 'long', locale = 'en-IN') {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(locale, { ...(DATE_FORMATS[style] || DATE_FORMATS.long), timeZone: 'UTC' });
}

export function formatWeekday(value, locale = 'en-IN') {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(locale, { weekday: 'long', timeZone: 'UTC' });
}

export function parseTime(str) {
  const m = (typeof str === 'string' ? str : '').match(/(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?/i);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] || 0);
  const ap = (m[3] || '').toLowerCase();
  if (ap === 'pm' && h < 12) h += 12;
  if (ap === 'am' && h === 12) h = 0;
  if (h > 23 || min > 59) return null;
  return [h, min];
}

export function getTargetTimestamp(dateVal, timeStr = '') {
  if (!dateVal) return NaN;
  const d = dateVal instanceof Date ? dateVal : new Date(dateVal);
  if (Number.isNaN(d.getTime())) return NaN;
  if (
    d.getUTCHours() !== 0 ||
    d.getUTCMinutes() !== 0 ||
    d.getUTCSeconds() !== 0 ||
    d.getUTCMilliseconds() !== 0
  ) {
    return d.getTime();
  }
  const [h, m] = parseTime(timeStr) || [0, 0];
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m).getTime();
}

const trim = (s) => (typeof s === 'string' ? s.trim() : '');

export function getMapUrl(ev) {
  if (!ev) return '';
  if (trim(ev.mapUrl)) return trim(ev.mapUrl);
  const q = [trim(ev.venueName), trim(ev.address)].filter(Boolean).join(', ');
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : '';
}

export function getEmbedMapUrl(ev) {
  if (!ev) return '';
  if (ev.lat && ev.lng) {
    return `https://maps.google.com/maps?q=${ev.lat},${ev.lng}&z=15&output=embed`;
  }
  const q = [trim(ev.venueName), trim(ev.address)].filter(Boolean).join(', ');
  return q ? `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed` : '';
}

export function getGoogleCalendarUrl(ev) {
  if (!ev?.date) return null;
  const d = new Date(ev.date);
  if (Number.isNaN(d.getTime())) return null;
  const utcStart = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const parsed = ev.allDay ? null : parseTime(ev.time);
  let dates;
  if (!parsed) {
    const fmt = (ms) => new Date(ms).toISOString().slice(0, 10).replace(/-/g, '');
    dates = `${fmt(utcStart)}/${fmt(utcStart + 864e5)}`;
  } else {
    const startMs = utcStart + parsed[0] * 36e5 + parsed[1] * 6e4;
    const fmt = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').split('.')[0];
    dates = `${fmt(startMs)}/${fmt(startMs + 108e5)}`;
  }
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.name || 'Wedding Event',
    dates,
    location: [ev.venueName, ev.address].filter(Boolean).join(', '),
    details: ev.note || ''
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function groupVenues(events = []) {
  const list = [];
  const map = new Map();
  events.forEach((ev) => {
    if (ev.hideFromVenues) return;
    const venueName = trim(ev.venueName);
    const address = trim(ev.address);
    if (!venueName && !address) return;
    const key = `${venueName.toLowerCase()}|${address.toLowerCase()}`;
    if (map.has(key)) {
      map.get(key).events.push(trim(ev.name) || 'Event');
      return;
    }
    const entry = {
      key,
      venueName,
      address,
      venue: [venueName, address].filter(Boolean).join(', '),
      mapUrl: getMapUrl(ev),
      embedUrl: getEmbedMapUrl(ev),
      events: [trim(ev.name) || 'Event']
    };
    map.set(key, entry);
    list.push(entry);
  });
  return list;
}

export function formatPhoneLink(phone) {
  const digits = trim(phone).replace(/\D/g, '');
  return digits.length >= 6 ? `tel:${trim(phone).replace(/[^\d+]/g, '')}` : '';
}

export function formatWhatsAppLink(phone) {
  const digits = trim(phone).replace(/\D/g, '').replace(/^0+/, '');
  if (digits.length < 8) return '';
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
}

export function formatPhoneDisplay(phone) {
  const s = trim(phone);
  return /^\+91\d{10}$/.test(s) ? `+91 ${s.slice(3, 8)} ${s.slice(8)}` : s;
}

export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}
