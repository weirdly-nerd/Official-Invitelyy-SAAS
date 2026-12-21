/* ==========================================================================
   The Royal Lotus — PIN-Protected Host Console
   ========================================================================== */

import { PALETTES, applyPalette } from "./lib/themes.js";

let hostPin = sessionStorage.getItem("rlo_host_pin") || "";

const loginView = document.getElementById("host-login-view");
const dashView = document.getElementById("host-dashboard-view");
const loginForm = document.getElementById("host-login-form");
const loginErr = document.getElementById("host-login-error");
const pinInput = document.getElementById("host-pin-input");
const logoutBtn = document.getElementById("host-logout-btn");

function authHeaders() {
  return {
    "Content-Type": "application/json",
    "x-host-pin": hostPin
  };
}

async function tryLogin(pin) {
  const res = await fetch("/api/backend/host/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin })
  });
  return res.ok;
}

async function loadDashboard() {
  const res = await fetch("/api/backend/host/dashboard", {
    headers: { "x-host-pin": hostPin }
  });
  if (res.status === 401) {
    showLogin("Session expired or invalid PIN.");
    return;
  }
  const data = await res.json();
  loginView.hidden = true;
  dashView.hidden = false;

  applyPalette(data.settings.defaultPalette);
  renderMetrics(data.metrics);
  renderSettings(data.settings);
  renderRsvps(data.rsvps || [], data.events || []);
  renderWishesMod(data.wishes || []);

  const exportLink = document.getElementById("hc-export-csv");
  exportLink.href = `/api/backend/host/rsvps.csv?pin=${encodeURIComponent(hostPin)}`;
}

function showLogin(msg = "") {
  sessionStorage.removeItem("rlo_host_pin");
  hostPin = "";
  loginView.hidden = false;
  dashView.hidden = true;
  loginErr.textContent = msg;
}

function renderMetrics(m) {
  document.getElementById("m-views").textContent = m.pageViews;
  document.getElementById("m-attending").textContent = m.totalAttendingGuests;
  document.getElementById("m-rsvp-split").textContent = `${m.acceptedCount} accepted · ${m.declinedCount} declined`;
  document.getElementById("m-wishes").textContent = m.totalWishes;
  document.getElementById("m-wishes-vis").textContent = `${m.visibleWishes} visible on wall`;
  document.getElementById("m-top-ceremony").textContent = m.topCeremony ? m.topCeremony.name : "—";
  document.getElementById("m-top-count").textContent = m.topCeremony ? `${m.topCeremony.count} expected guests` : "";

  const list = document.getElementById("hc-ceremony-bars");
  const max = Math.max(1, ...m.ceremonies.map((c) => c.count));
  list.innerHTML = m.ceremonies.map((c) => `
    <div class="hc-ceremony-row">
      <div class="hc-ceremony-meta">
        <span>${c.name}</span>
        <strong>${c.count} guests</strong>
      </div>
      <div class="hc-bar-track">
        <div class="hc-bar-fill" style="width:${Math.round((c.count / max) * 100)}%"></div>
      </div>
    </div>
  `).join("");
}

function renderSettings(settings) {
  const select = document.getElementById("set-palette");
  select.innerHTML = PALETTES.map((p) => `<option value="${p.id}">${p.name}</option>`).join("");
  select.value = settings.defaultPalette || "royal-lotus";
  document.getElementById("set-hashtag").value = settings.hashtag || "#RahulWedsPriya";
  document.getElementById("set-quote").value = settings.coupleQuote || "";
}

function renderRsvps(rsvps, events = []) {
  const tbody = document.getElementById("hc-rsvp-tbody");
  if (!rsvps.length) {
    tbody.innerHTML = `<tr><td colspan="6">No RSVPs recorded yet.</td></tr>`;
    return;
  }
  const eventNames = {};
  events.forEach((ev) => {
    eventNames[String(ev.id).toLowerCase()] = ev.name;
    eventNames[String(ev.name).toLowerCase()] = ev.name;
  });
  tbody.innerHTML = "";
  rsvps.forEach((r) => {
    const tr = document.createElement("tr");
    const tdName = document.createElement("td");
    tdName.textContent = r.name;

    const tdStatus = document.createElement("td");
    const pill = document.createElement("span");
    pill.className = `hc-pill-status ${r.attending}`;
    pill.textContent = r.attending === "accept" ? "Attending" : "Declined";
    tdStatus.appendChild(pill);

    const tdGuests = document.createElement("td");
    tdGuests.textContent = r.attending === "accept" ? String(r.guests) : "0";

    const tdCer = document.createElement("td");
    const cerList = (r.ceremonies || []).map((c) => eventNames[String(c).toLowerCase()] || c);
    tdCer.textContent = cerList.join(", ") || "—";

    const tdBless = document.createElement("td");
    tdBless.textContent = r.blessings || "—";

    const tdDate = document.createElement("td");
    tdDate.textContent = new Date(r.createdAt).toLocaleDateString();

    tr.append(tdName, tdStatus, tdGuests, tdCer, tdBless, tdDate);
    tbody.appendChild(tr);
  });
}

function renderWishesMod(wishes) {
  const host = document.getElementById("hc-wishes-list");
  if (!wishes.length) {
    host.innerHTML = `<p>No wishes submitted yet.</p>`;
    return;
  }
  host.innerHTML = "";
  wishes.forEach((w) => {
    const card = document.createElement("article");
    card.className = `hc-wish-mod-card${w.hidden ? " is-hidden" : ""}`;

    const top = document.createElement("div");
    const msg = document.createElement("p");
    msg.className = "hc-wish-mod-msg";
    msg.textContent = `"${w.message}"`;
    const meta = document.createElement("p");
    meta.className = "hc-wish-mod-meta";
    meta.textContent = `— ${w.name} (${w.relation || "Well-Wisher"}) · ❤️ ${w.blessings || 0}${w.hidden ? " · HIDDEN" : ""}`;
    top.append(msg, meta);

    const actions = document.createElement("div");
    actions.className = "hc-wish-mod-actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "hc-btn";
    toggleBtn.textContent = w.hidden ? "Show on Wall" : "Hide from Wall";
    toggleBtn.addEventListener("click", async () => {
      const res = await fetch(`/api/backend/host/wishes/${encodeURIComponent(w.id)}/toggle`, {
        method: "PATCH",
        headers: authHeaders()
      });
      if (res.ok) loadDashboard();
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "hc-btn danger";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", async () => {
      const res = await fetch(`/api/backend/host/wishes/${encodeURIComponent(w.id)}`, {
        method: "DELETE",
        headers: authHeaders()
      });
      if (res.ok) loadDashboard();
    });

    actions.append(toggleBtn, delBtn);
    card.append(top, actions);
    host.appendChild(card);
  });
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const pin = pinInput.value.trim();
  if (!pin) return;
  const ok = await tryLogin(pin);
  if (!ok) {
    loginErr.textContent = "Incorrect PIN. Try again.";
    return;
  }
  hostPin = pin;
  sessionStorage.setItem("rlo_host_pin", pin);
  loginErr.textContent = "";
  loadDashboard();
});

logoutBtn.addEventListener("click", () => showLogin(""));

document.getElementById("hc-settings-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const statusEl = document.getElementById("hc-settings-status");
  const defaultPalette = document.getElementById("set-palette").value;
  const hashtag = document.getElementById("set-hashtag").value.trim();
  const coupleQuote = document.getElementById("set-quote").value.trim();

  const res = await fetch("/api/backend/host/settings", {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ defaultPalette, hashtag, coupleQuote })
  });
  if (res.ok) {
    applyPalette(defaultPalette);
    statusEl.textContent = "Defaults saved!";
    setTimeout(() => { statusEl.textContent = ""; }, 2500);
  } else {
    statusEl.textContent = "Failed to save.";
  }
});

if (hostPin) {
  loadDashboard();
} else {
  showLogin("");
}
