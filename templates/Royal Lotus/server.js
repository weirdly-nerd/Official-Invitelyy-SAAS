"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = Number(process.env.PORT || 8765);
const ROOT_DIR = __dirname;
const DIST_DIR = path.join(ROOT_DIR, "dist");
const SRC_DIR = path.join(ROOT_DIR, "src");
const DB_PATH = path.join(ROOT_DIR, "data", "db.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ics": "text/calendar; charset=utf-8",
  ".csv": "text/csv; charset=utf-8"
};

function readDb() {
  const raw = fs.readFileSync(DB_PATH, "utf8");
  return JSON.parse(raw);
}

function writeDb(db) {
  const tmp = DB_PATH + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DB_PATH);
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function csvEscape(val) {
  const s = String(val ?? "").replace(/\r?\n/g, " ");
  if (/[",]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function getBaseStaticDir() {
  return fs.existsSync(path.join(DIST_DIR, "index.html")) ? DIST_DIR : SRC_DIR;
}

function serveFile(res, filePath) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    return false;
  }
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || "application/octet-stream";
  const headers = { "Content-Type": mime };
  if (ext === ".webp" || ext === ".woff2") {
    headers["Cache-Control"] = "public, max-age=86400";
  } else if (ext === ".html") {
    headers["Cache-Control"] = "no-cache";
  }
  res.writeHead(200, headers);
  fs.createReadStream(filePath).pipe(res);
  return true;
}

function verifyHostPin(req, urlObj, db) {
  const pin = req.headers["x-host-pin"] || urlObj.searchParams.get("pin") || "";
  return String(pin) === String(db.settings.hostPin || "1234");
}

function computeHostMetrics(db) {
  const accepted = db.rsvps.filter((r) => r.attending === "accept");
  const declined = db.rsvps.filter((r) => r.attending === "decline");
  const totalAttendingGuests = accepted.reduce((sum, r) => sum + (Number(r.guests) || 1), 0);
  const ceremonyCounts = {};
  const ceremonyLookup = {};
  (db.invite.events || []).forEach((ev) => {
    ceremonyCounts[ev.id] = { id: ev.id, name: ev.name, count: 0 };
    ceremonyLookup[String(ev.id).toLowerCase()] = ev.id;
    ceremonyLookup[String(ev.name).toLowerCase()] = ev.id;
  });

  accepted.forEach((r) => {
    const g = Number(r.guests) || 1;
    const list = Array.isArray(r.ceremonies) && r.ceremonies.length
      ? r.ceremonies
      : Object.keys(ceremonyCounts);
    const seen = new Set();
    list.forEach((cid) => {
      const key = ceremonyLookup[String(cid).toLowerCase()];
      if (key && ceremonyCounts[key] && !seen.has(key)) {
        seen.add(key);
        ceremonyCounts[key].count += g;
      }
    });
  });

  const ceremonies = Object.values(ceremonyCounts);
  let topCeremony = ceremonies[0] || { name: "Wedding", count: 0 };
  ceremonies.forEach((c) => {
    if (c.count > topCeremony.count) topCeremony = c;
  });

  return {
    pageViews: db.pageViews || 0,
    totalAttendingGuests,
    acceptedCount: accepted.length,
    declinedCount: declined.length,
    totalWishes: db.wishes.length,
    visibleWishes: db.wishes.filter((w) => !w.hidden).length,
    topCeremony,
    ceremonies
  };
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const pathname = decodeURIComponent(urlObj.pathname);
    const method = req.method.toUpperCase();

    // -----------------------------------------------------------------------
    // Public API Routes
    // -----------------------------------------------------------------------
    if (pathname === "/api/backend/public/visit" && method === "POST") {
      const db = readDb();
      db.pageViews = (db.pageViews || 0) + 1;
      writeDb(db);
      return sendJson(res, 200, { ok: true, pageViews: db.pageViews });
    }

    const inviteMatch = pathname.match(/^\/api\/backend\/public\/invite\/([^/]+)$/);
    if (inviteMatch && method === "GET") {
      const db = readDb();
      if (urlObj.searchParams.get("visit") === "1") {
        db.pageViews = (db.pageViews || 0) + 1;
        writeDb(db);
      }
      return sendJson(res, 200, {
        slug: db.slug,
        pageViews: db.pageViews,
        settings: {
          defaultPalette: db.settings.defaultPalette,
          hashtag: db.settings.hashtag,
          coupleQuote: db.settings.coupleQuote
        },
        invite: db.invite,
        wishes: db.wishes.filter((w) => !w.hidden)
      });
    }

    const rsvpMatch = pathname.match(/^\/api\/backend\/public\/invite\/([^/]+)\/rsvp$/);
    if (rsvpMatch && method === "POST") {
      const body = await readRequestBody(req);
      const name = String(body.name || "").trim();
      const attending = body.attending === "decline" ? "decline" : "accept";
      const guests = Math.min(12, Math.max(1, Number(body.guests) || 1));
      const ceremonies = attending === "accept" && Array.isArray(body.ceremonies)
        ? body.ceremonies.map(String)
        : [];
      const blessings = String(body.blessings || "").trim();

      if (!name) return sendJson(res, 400, { error: "Guest name is required." });

      const db = readDb();
      const record = {
        id: `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        attending,
        guests: attending === "accept" ? guests : 0,
        ceremonies,
        blessings,
        createdAt: new Date().toISOString()
      };
      db.rsvps.unshift(record);
      writeDb(db);
      return sendJson(res, 200, { ok: true, rsvp: record });
    }

    const wishMatch = pathname.match(/^\/api\/backend\/public\/invite\/([^/]+)\/wish$/);
    if (wishMatch && method === "POST") {
      const body = await readRequestBody(req);
      const name = String(body.name || "").trim();
      const relation = String(body.relation || "").trim();
      const message = String(body.message || "").trim();
      if (!name || !message) {
        return sendJson(res, 400, { error: "Name and wish message are required." });
      }
      const db = readDb();
      const wish = {
        id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        relation,
        message,
        blessings: 0,
        hidden: false,
        createdAt: new Date().toISOString()
      };
      db.wishes.unshift(wish);
      writeDb(db);
      return sendJson(res, 200, { ok: true, wish });
    }

    const blessMatch = pathname.match(/^\/api\/backend\/public\/invite\/([^/]+)\/wish\/([^/]+)\/bless$/);
    if (blessMatch && method === "POST") {
      const wishId = blessMatch[2];
      const db = readDb();
      const wish = db.wishes.find((w) => w.id === wishId);
      if (!wish) return sendJson(res, 404, { error: "Wish not found." });
      wish.blessings = (Number(wish.blessings) || 0) + 1;
      writeDb(db);
      return sendJson(res, 200, { ok: true, blessings: wish.blessings, wish });
    }

    // -----------------------------------------------------------------------
    // Host Console API Routes (PIN-Protected)
    // -----------------------------------------------------------------------
    if (pathname === "/api/backend/host/login" && method === "POST") {
      const body = await readRequestBody(req);
      const db = readDb();
      if (String(body.pin || "") !== String(db.settings.hostPin || "1234")) {
        return sendJson(res, 401, { error: "Invalid Host PIN." });
      }
      return sendJson(res, 200, { ok: true });
    }

    if (pathname.startsWith("/api/backend/host/")) {
      const db = readDb();
      if (!verifyHostPin(req, urlObj, db)) {
        return sendJson(res, 401, { error: "Unauthorized. Valid x-host-pin required." });
      }

      if (pathname === "/api/backend/host/dashboard" && method === "GET") {
        return sendJson(res, 200, {
          ok: true,
          metrics: computeHostMetrics(db),
          events: db.invite.events || [],
          settings: {
            defaultPalette: db.settings.defaultPalette,
            hashtag: db.settings.hashtag,
            coupleQuote: db.settings.coupleQuote
          },
          rsvps: db.rsvps,
          wishes: db.wishes
        });
      }

      if (pathname === "/api/backend/host/settings" && method === "PATCH") {
        const body = await readRequestBody(req);
        if (typeof body.defaultPalette === "string" && body.defaultPalette.trim()) {
          db.settings.defaultPalette = body.defaultPalette.trim();
        }
        if (typeof body.hashtag === "string" && body.hashtag.trim()) {
          const tag = body.hashtag.trim();
          db.settings.hashtag = tag.startsWith("#") ? tag : `#${tag}`;
        }
        if (typeof body.coupleQuote === "string" && body.coupleQuote.trim()) {
          db.settings.coupleQuote = body.coupleQuote.trim();
        }
        if (typeof body.hostPin === "string" && /^\d{4,8}$/.test(body.hostPin.trim())) {
          db.settings.hostPin = body.hostPin.trim();
        }
        writeDb(db);
        return sendJson(res, 200, {
          ok: true,
          settings: {
            defaultPalette: db.settings.defaultPalette,
            hashtag: db.settings.hashtag,
            coupleQuote: db.settings.coupleQuote
          }
        });
      }

      if (pathname === "/api/backend/host/rsvps.csv" && method === "GET") {
        const nameMap = {};
        (db.invite.events || []).forEach((ev) => {
          nameMap[String(ev.id).toLowerCase()] = ev.name;
          nameMap[String(ev.name).toLowerCase()] = ev.name;
        });
        const rows = [["Name", "Status", "Guests", "Ceremonies", "Blessings", "Submitted At"]];
        db.rsvps.forEach((r) => {
          const cerLabels = (r.ceremonies || []).map((c) => nameMap[String(c).toLowerCase()] || c);
          rows.push([
            r.name,
            r.attending === "accept" ? "Attending" : "Declined",
            r.guests,
            cerLabels.join(" | "),
            r.blessings,
            r.createdAt
          ]);
        });
        const csv = rows.map((row) => row.map(csvEscape).join(",")).join("\r\n");
        res.writeHead(200, {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="royal-lotus-rsvps.csv"',
          "Cache-Control": "no-store"
        });
        return res.end(csv);
      }

      const toggleMatch = pathname.match(/^\/api\/backend\/host\/wishes\/([^/]+)\/toggle$/);
      if (toggleMatch && method === "PATCH") {
        const wish = db.wishes.find((w) => w.id === toggleMatch[1]);
        if (!wish) return sendJson(res, 404, { error: "Wish not found." });
        wish.hidden = !wish.hidden;
        writeDb(db);
        return sendJson(res, 200, { ok: true, wish });
      }

      const deleteMatch = pathname.match(/^\/api\/backend\/host\/wishes\/([^/]+)$/);
      if (deleteMatch && method === "DELETE") {
        const idx = db.wishes.findIndex((w) => w.id === deleteMatch[1]);
        if (idx === -1) return sendJson(res, 404, { error: "Wish not found." });
        db.wishes.splice(idx, 1);
        writeDb(db);
        return sendJson(res, 200, { ok: true });
      }

      return sendJson(res, 404, { error: "Host API route not found." });
    }

    // -----------------------------------------------------------------------
    // HTML Page Routes & Static Assets
    // -----------------------------------------------------------------------
    const baseDir = getBaseStaticDir();

    if (pathname === "/" || pathname === "/index.html" || pathname.startsWith("/template-frame/")) {
      if (serveFile(res, path.join(baseDir, "index.html"))) return;
    }
    if (pathname === "/preview" || pathname === "/preview.html") {
      if (serveFile(res, path.join(baseDir, "preview.html"))) return;
    }
    if (pathname === "/host" || pathname === "/host.html") {
      if (serveFile(res, path.join(baseDir, "host.html"))) return;
    }

    // Static file lookup inside baseDir (dist or src), then root (assets, fonts)
    const relPath = pathname.replace(/^\/+/, "");
    const safeRel = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, "");
    const candidateDist = path.join(baseDir, safeRel);
    const candidateRoot = path.join(ROOT_DIR, safeRel);

    if (serveFile(res, candidateDist)) return;
    if (serveFile(res, candidateRoot)) return;

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
  } catch (err) {
    console.error("Server error:", err);
    if (!res.headersSent) {
      sendJson(res, 500, { error: err.message || "Internal server error" });
    }
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`The Royal Lotus server running at http://127.0.0.1:${PORT}`);
});
