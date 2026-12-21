import fs from 'node:fs';
import path from 'node:path';
import { getDefaultInvitationContent, DEFAULT_PREVIEW_WISHES } from './templates.js';

const DATA_DIR = path.resolve('data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function createInitialDb() {
  return {
    hostPin: '1234',
    invite: {
      id: 'wed_royal_burgundy',
      templateSlug: 'royal-burgundy',
      subdomain: 'rahul-priya',
      status: 'published',
      views: 128,
      content: getDefaultInvitationContent(),
      settings: {
        showRsvp: true,
        showWishes: true,
        showGallery: true,
        showCountdown: true,
        showGuestCount: true,
        palette: 'burgundy',
        languages: ['en', 'hi', 'gu', 'mr', 'ta', 'te', 'ur'],
        defaultLanguage: 'en'
      }
    },
    rsvps: [
      {
        id: 'rsvp_seed_1',
        guestName: 'Aarav Malhotra',
        attending: 'yes',
        guestCount: 3,
        events: ['Haldi', 'Mehndi', 'Sangeet', 'Wedding', 'Reception'],
        message: 'Cannot wait to celebrate with both families!',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
      },
      {
        id: 'rsvp_seed_2',
        guestName: 'Meera & Kabir Nair',
        attending: 'yes',
        guestCount: 2,
        events: ['Sangeet', 'Wedding', 'Reception'],
        message: 'Congratulations Rahul and Priya!',
        createdAt: new Date(Date.now() - 86400000).toISOString()
      }
    ],
    wishes: DEFAULT_PREVIEW_WISHES.map((w, i) => ({
      ...w,
      _id: `wish_${i + 1}`,
      blessings: [12, 9, 15][i] || 5,
      createdAt: new Date(Date.now() - 86400000 * (3 - i)).toISOString()
    }))
  };
}

export function readDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  if (!parsed.invite) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  if (!parsed.hostPin) parsed.hostPin = '1234';
  parsed.wishes = (parsed.wishes || []).map((w) => ({
    blessings: 0,
    ...w
  }));
  return parsed;
}

export function writeDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}
