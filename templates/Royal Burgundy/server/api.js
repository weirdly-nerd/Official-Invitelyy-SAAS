import express from 'express';
import crypto from 'node:crypto';
import { readDb, writeDb } from './db.js';

function err(res, status, message) {
  return res.status(status).json({ success: false, error: { message } });
}

function checkHostPin(req, db) {
  const pin = req.headers['x-host-pin'] || req.query.pin;
  return String(pin || '') === String(db.hostPin || '1234');
}

export function createApiRouter() {
  const router = express.Router();
  router.use(express.json({ limit: '1mb' }));

  router.get('/health', (_req, res) => res.json({ success: true, data: { ok: true } }));

  // Public invitation data
  router.get('/public/invite/:slug', (_req, res) => {
    const db = readDb();
    const { invite, wishes } = db;
    res.json({
      success: true,
      data: {
        id: invite.id,
        templateSlug: invite.templateSlug,
        subdomain: invite.subdomain,
        status: invite.status,
        content: invite.content,
        settings: invite.settings,
        wishes: wishes.filter((w) => w.approved !== false)
      }
    });
  });

  // Guest RSVP
  router.post('/public/invite/:slug/rsvp', (req, res) => {
    const { guestName, attending = 'yes', guestCount = 1, events = [], message = '' } = req.body || {};
    if (!String(guestName || '').trim()) return err(res, 400, 'Please enter your name.');

    const db = readDb();
    const rsvp = {
      id: 'rsvp_' + crypto.randomBytes(5).toString('hex'),
      guestName: String(guestName).trim().slice(0, 120),
      attending: attending === 'no' ? 'no' : 'yes',
      guestCount: attending === 'yes' ? Math.min(20, Math.max(1, Number(guestCount) || 1)) : 0,
      events: Array.isArray(events) ? events : [],
      message: String(message || '').trim().slice(0, 500),
      createdAt: new Date().toISOString()
    };
    db.rsvps.unshift(rsvp);
    writeDb(db);
    res.json({ success: true, data: rsvp });
  });

  // Guest Wish
  router.post('/public/invite/:slug/wish', (req, res) => {
    const { name, message, relation = '' } = req.body || {};
    if (!String(name || '').trim() || !String(message || '').trim()) {
      return err(res, 400, 'Please enter your name and wish.');
    }

    const db = readDb();
    const wish = {
      _id: 'wish_' + crypto.randomBytes(5).toString('hex'),
      name: String(name).trim().slice(0, 80),
      relation: String(relation).trim().slice(0, 60),
      message: String(message).trim().slice(0, 400),
      blessings: 1,
      approved: true,
      createdAt: new Date().toISOString()
    };
    db.wishes.unshift(wish);
    writeDb(db);
    res.json({ success: true, data: wish });
  });

  // Tap-to-bless wish reaction
  router.post('/public/invite/:slug/wish/:wishId/bless', (req, res) => {
    const db = readDb();
    const wish = db.wishes.find((w) => w._id === req.params.wishId);
    if (!wish) return err(res, 404, 'Wish not found.');
    wish.blessings = (wish.blessings || 0) + 1;
    writeDb(db);
    res.json({ success: true, data: { _id: wish._id, blessings: wish.blessings } });
  });

  router.post('/public/invite/:slug/view', (_req, res) => {
    const db = readDb();
    db.invite.views = (db.invite.views || 0) + 1;
    writeDb(db);
    res.json({ success: true, data: { ok: true } });
  });

  // Host Console Endpoints (PIN-protected)
  router.post('/host/login', (req, res) => {
    const db = readDb();
    const { pin } = req.body || {};
    if (String(pin || '') !== String(db.hostPin || '1234')) {
      return err(res, 401, 'Incorrect host PIN.');
    }
    res.json({ success: true, data: { authenticated: true } });
  });

  router.get('/host/overview', (req, res) => {
    const db = readDb();
    if (!checkHostPin(req, db)) return err(res, 401, 'Host PIN required.');

    const attendingRsvps = db.rsvps.filter((r) => r.attending === 'yes');
    const declinedRsvps = db.rsvps.filter((r) => r.attending === 'no');
    const totalGuests = attendingRsvps.reduce((sum, r) => sum + (Number(r.guestCount) || 1), 0);

    const eventCounts = {};
    for (const ev of db.invite.content?.events || []) {
      eventCounts[ev.name] = 0;
    }
    for (const r of attendingRsvps) {
      const n = Number(r.guestCount) || 1;
      for (const evName of r.events || []) {
        eventCounts[evName] = (eventCounts[evName] || 0) + n;
      }
    }

    res.json({
      success: true,
      data: {
        invite: db.invite,
        stats: {
          views: db.invite.views || 0,
          totalResponses: db.rsvps.length,
          attendingResponses: attendingRsvps.length,
          declinedResponses: declinedRsvps.length,
          totalGuests,
          totalWishes: db.wishes.length,
          eventCounts
        },
        rsvps: db.rsvps,
        wishes: db.wishes
      }
    });
  });

  router.get('/host/rsvps.csv', (req, res) => {
    const db = readDb();
    if (!checkHostPin(req, db)) return err(res, 401, 'Host PIN required.');
    const rows = [
      ['Guest Name', 'Status', 'Guest Count', 'Events', 'Message', 'Submitted At'],
      ...db.rsvps.map((r) => [
        r.guestName,
        r.attending === 'yes' ? 'Attending' : 'Declined',
        r.guestCount ?? 0,
        (r.events || []).join('; '),
        r.message || '',
        r.createdAt
      ])
    ];
    const csv = rows.map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="rahul-priya-rsvps.csv"');
    res.send(csv);
  });

  router.patch('/host/wishes/:wishId/toggle', (req, res) => {
    const db = readDb();
    if (!checkHostPin(req, db)) return err(res, 401, 'Host PIN required.');
    const wish = db.wishes.find((w) => w._id === req.params.wishId);
    if (!wish) return err(res, 404, 'Wish not found.');
    wish.approved = wish.approved === false;
    writeDb(db);
    res.json({ success: true, data: wish });
  });

  router.delete('/host/wishes/:wishId', (req, res) => {
    const db = readDb();
    if (!checkHostPin(req, db)) return err(res, 401, 'Host PIN required.');
    db.wishes = db.wishes.filter((w) => w._id !== req.params.wishId);
    writeDb(db);
    res.json({ success: true, data: { deleted: true } });
  });

  router.patch('/host/settings', (req, res) => {
    const db = readDb();
    if (!checkHostPin(req, db)) return err(res, 401, 'Host PIN required.');
    const { palette, coupleQuote, hashtag } = req.body || {};
    if (palette) db.invite.settings.palette = palette;
    if (typeof coupleQuote === 'string') db.invite.content.coupleQuote = coupleQuote.trim();
    if (typeof hashtag === 'string') db.invite.content.hashtag = hashtag.trim();
    writeDb(db);
    res.json({ success: true, data: db.invite });
  });

  return router;
}
