/* ==========================================================================
   The Royal Gateway — Main Interactive Application
   ========================================================================== */

import { playSealChime, playRevealChime, startAmbientMusic, stopAmbientMusic, isAmbientPlaying } from "./lib/sound.js";
import { PALETTES, applyPalette } from "./lib/themes.js";
import {
  buildOrnateDividers,
  buildCornerFiligrees,
  buildDateMirrors,
  buildCountdownFrames,
  buildJharokhaFrames,
  buildCompasses,
  makeGildedFrameSvg
} from "./lib/ornaments.js";

const SLUG = window.__INVITE_SLUG__ || "royal-gateway";

const state = {
  invite: null,
  settings: {
    defaultPalette: "royal-crimson",
    hashtag: "#InvitelyWedding",
    coupleQuote: "Two souls, one royal journey — written in starlight and blessed by family."
  },
  wishes: [],
  gallery: [],
  activeGalleryIdx: 0,
  dateRevealed: false,
  lightboxOpen: false,
  blessedWishes: new Set(JSON.parse(localStorage.getItem("rgw_blessed_wishes") || "[]"))
};

function detectEmbedMode() {
  const params = new URLSearchParams(window.location.search);
  const isEmbedded = window.self !== window.top || params.get("embed") === "1" || window.location.pathname.startsWith("/template-frame/");
  if (isEmbedded) {
    document.body.classList.add("rgw-embedded");
  }
}

function esc(s) {
  if (!s) return "";
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function applyInviteToDOM(inv) {
  if (!inv) return;

  const gf = inv.groomFirst || inv.groomFirstName || "Groom";
  const bf = inv.brideFirst || inv.brideFirstName || "Bride";
  const gl = inv.groomLast || inv.groomLastName || "";
  const bl = inv.brideLast || inv.brideLastName || "";
  const groomFull = `${gf} ${gl}`.trim();
  const brideFull = `${bf} ${bl}`.trim();
  const family = inv.familyDetails || {};
  const wDate = inv.weddingDate ? new Date(inv.weddingDate) : null;

  document.title = `The Royal Gateway — ${gf} & ${bf} Wedding Invitation`;

  const gateCoupleTitle = document.querySelector(".rgw-gate-couple-title");
  if (gateCoupleTitle) gateCoupleTitle.textContent = `${gf} & ${bf}`;

  const heroGroom = document.getElementById("hero-groom");
  const heroBride = document.getElementById("hero-bride");
  if (heroGroom) heroGroom.textContent = gf.toUpperCase();
  if (heroBride) heroBride.textContent = bf.toUpperCase();

  const sideMonogram = document.getElementById("side-monogram");
  if (sideMonogram) sideMonogram.textContent = `${gf[0]} & ${bf[0]}`;
  const sideNames = document.getElementById("side-names");
  if (sideNames) sideNames.textContent = `${gf} & ${bf}`;

  if (wDate && !isNaN(wDate.getTime())) {
    const dayMonth = wDate.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }).toUpperCase();
    const year = String(wDate.getFullYear());
    const dateTextDay = document.querySelector(".rgw-date-text-day");
    const dateTextYear = document.querySelector(".rgw-date-text-year");
    if (dateTextDay) dateTextDay.textContent = dayMonth;
    if (dateTextYear) dateTextYear.textContent = year;

    const scratchDate = document.querySelector(".rgw-scratch-date");
    if (scratchDate) {
      scratchDate.textContent = wDate.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
    }

    const footerDate = document.querySelector(".rgw-footer-date");
    if (footerDate) {
      footerDate.textContent = wDate.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).toUpperCase();
    }
  }

  const groomNameEl = document.querySelector("#couple .rgw-portrait-card:first-child .rgw-person-name");
  const brideNameEl = document.querySelector("#couple .rgw-portrait-card:last-child .rgw-person-name");
  if (groomNameEl) groomNameEl.textContent = groomFull.toUpperCase();
  if (brideNameEl) brideNameEl.textContent = brideFull.toUpperCase();

  if (family.groomFather && family.groomMother) {
    const groomParents = document.querySelector("#couple .rgw-portrait-card:first-child .rgw-person-parents");
    if (groomParents) groomParents.textContent = `Son of ${family.groomFather} & ${family.groomMother}`;
  }
  if (family.brideFather && family.brideMother) {
    const brideParents = document.querySelector("#couple .rgw-portrait-card:last-child .rgw-person-parents");
    if (brideParents) brideParents.textContent = `Daughter of ${family.brideFather} & ${family.brideMother}`;
  }

  applyFamilyData(family);

  const monogramBadge = document.querySelector(".rgw-monogram-badge");
  if (monogramBadge) monogramBadge.textContent = `${gf[0]}&${bf[0]}`;
  const rsvpCouple = document.querySelector(".rgw-rsvp-couple");
  if (rsvpCouple) rsvpCouple.textContent = `${gf.toUpperCase()} & ${bf.toUpperCase()}`;

  const wishTextarea = document.getElementById("wish-msg");
  if (wishTextarea) wishTextarea.placeholder = `Leave a heartfelt wish for ${gf} & ${bf}`;

  const footerNames = document.querySelector(".rgw-footer-names");
  if (footerNames) footerNames.textContent = `${gf.toUpperCase()} & ${bf.toUpperCase()}`;

  if (inv.photos && inv.photos.length > 0) {
    const groomImg = document.querySelector(".rgw-couple-groom-img");
    const brideImg = document.querySelector(".rgw-couple-bride-img");
    if (groomImg && inv.photos[0]) groomImg.src = inv.photos[0];
    if (brideImg && inv.photos[1]) brideImg.src = inv.photos[1] || inv.photos[0];
  }
}

function applyFamilyData(family) {
  if (!family) return;
  const familySection = document.getElementById("family");
  if (!familySection) return;

  const groomCards = familySection.querySelectorAll(".rgw-family-stagger:first-of-type .rgw-family-card");
  if (family.groomFather && groomCards[0]) {
    const nameEl = groomCards[0].querySelector(".rgw-family-name");
    if (nameEl) nameEl.textContent = family.groomFather.toUpperCase();
  }
  if (family.groomMother) {
    const motherCard = familySection.querySelector(".rgw-family-stagger:first-of-type .right-offset .rgw-family-card");
    if (motherCard) {
      const nameEl = motherCard.querySelector(".rgw-family-name");
      if (nameEl) nameEl.textContent = family.groomMother.toUpperCase();
    }
  }

  const brideStagger = familySection.querySelectorAll(".rgw-family-stagger")[1];
  if (brideStagger) {
    if (family.brideFather) {
      const card = brideStagger.querySelector(".rgw-family-col:not(.right-offset) .rgw-family-card");
      if (card) {
        const nameEl = card.querySelector(".rgw-family-name");
        if (nameEl) nameEl.textContent = family.brideFather.toUpperCase();
      }
    }
    if (family.brideMother) {
      const motherCard = brideStagger.querySelector(".right-offset .rgw-family-card");
      if (motherCard) {
        const nameEl = motherCard.querySelector(".rgw-family-name");
        if (nameEl) nameEl.textContent = family.brideMother.toUpperCase();
      }
    }
  }
}

async function loadInviteData() {
  if (window.__INVITE_DATA__) {
    const data = window.__INVITE_DATA__;
    state.invite = data.invite;
    state.settings = { ...state.settings, ...data.settings };
    state.wishes = data.wishes || [];
    state.gallery = (data.invite && data.invite.gallery) || [];

    const sessionPalette = sessionStorage.getItem("rgw_session_palette");
    applyPalette(sessionPalette || state.settings.defaultPalette);
    syncThemeUI();

    applyInviteToDOM(data.invite);
    renderStoryTimeline(data.invite.story || []);
    renderEventsScrolls(data.invite.events || []);
    renderGallery();
    renderWishes();
    syncDynamicText();

    if (data.invite.weddingDate) {
      initCountdown(new Date(data.invite.weddingDate));
    }
    return;
  }

  try {
    const res = await fetch(`/api/public/invite/${SLUG}`);
    if (!res.ok) throw new Error("Failed to load invite");
    const data = await res.json();
    state.invite = data.invite;
    state.settings = { ...state.settings, ...data.settings };
    state.wishes = data.wishes || [];
    state.gallery = (data.invite && data.invite.gallery) || [];

    const sessionPalette = sessionStorage.getItem("rgw_session_palette");
    applyPalette(sessionPalette || state.settings.defaultPalette);
    syncThemeUI();

    applyInviteToDOM(data.invite);
    renderStoryTimeline(data.invite.story || []);
    renderEventsScrolls(data.invite.events || []);
    renderGallery();
    renderWishes();
    syncDynamicText();

    if (data.invite.weddingDate) {
      initCountdown(new Date(data.invite.weddingDate));
    }
  } catch (err) {
    console.warn("Using fallback local invite state:", err);
  }
}

function syncDynamicText() {
  const hashtagEl = document.getElementById("rgw-hashtag-text");
  if (hashtagEl) hashtagEl.textContent = state.settings.hashtag;

  const sideQuote = document.getElementById("side-quote");
  if (sideQuote) sideQuote.textContent = state.settings.coupleQuote;

  const footerSig = document.getElementById("rgw-footer-signature");
  if (footerSig && state.invite) {
    const gf = state.invite.groomFirst || state.invite.groomFirstName || "";
    const bf = state.invite.brideFirst || state.invite.brideFirstName || "";
    footerSig.textContent = `Crafted for ${gf} & ${bf}`;
  }

  const waShare = document.getElementById("side-wa-share");
  if (waShare && state.invite) {
    const gf = state.invite.groomFirst || state.invite.groomFirstName || "";
    const bf = state.invite.brideFirst || state.invite.brideFirstName || "";
    const msg = `You are warmly invited to the wedding of ${gf} & ${bf}! ${window.location.href}`;
    waShare.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }
}

function revealDateSummary() {
  if (state.dateRevealed) return;
  state.dateRevealed = true;
  const sideDate = document.getElementById("side-date-status");
  if (sideDate && state.invite && state.invite.weddingDate) {
    const wd = new Date(state.invite.weddingDate);
    sideDate.textContent = wd.toLocaleDateString("en-IN", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
  }
}

/* --------------------------------------------------------------------------
   1. Multi-Palette Live Theme Switcher
   -------------------------------------------------------------------------- */
function initThemeSwitcher() {
  const optionsHost = document.getElementById("rgw-theme-options");
  const pillBtn = document.getElementById("rgw-theme-pill");
  const popover = document.getElementById("rgw-theme-popover");
  if (!optionsHost || !pillBtn || !popover) return;

  optionsHost.innerHTML = PALETTES.map((p) => `
    <button type="button" class="rgw-theme-option" data-palette-choice="${p.id}" role="menuitem">
      <span>${p.name}</span>
      <span class="rgw-swatches">${p.swatches.map((c) => `<i style="background:${c}"></i>`).join("")}</span>
    </button>
  `).join("");

  optionsHost.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-palette-choice]");
    if (!btn) return;
    const chosen = applyPalette(btn.getAttribute("data-palette-choice"));
    sessionStorage.setItem("rgw_session_palette", chosen);
    syncThemeUI();
    popover.classList.remove("open");
    pillBtn.setAttribute("aria-expanded", "false");
  });

  pillBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = popover.classList.toggle("open");
    pillBtn.setAttribute("aria-expanded", String(isOpen));
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".rgw-theme-wrap")) {
      popover.classList.remove("open");
      pillBtn.setAttribute("aria-expanded", "false");
    }
  });

  syncThemeUI();
}

function syncThemeUI() {
  const current = document.documentElement.getAttribute("data-palette") || "royal-crimson";
  document.querySelectorAll("[data-palette-choice]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-palette-choice") === current);
  });
}

/* --------------------------------------------------------------------------
   2. Sound Engine Controls
   -------------------------------------------------------------------------- */
function syncSoundButtons() {
  const playing = isAmbientPlaying();
  const soundPill = document.getElementById("rgw-sound-pill");
  const soundLabel = document.getElementById("rgw-sound-label");
  const soundWaves = document.getElementById("rgw-sound-waves");
  const latkanBtn = document.getElementById("rgw-latkan-btn");

  if (soundPill) {
    soundPill.classList.toggle("is-active", playing);
    soundPill.setAttribute("aria-pressed", String(playing));
  }
  if (soundLabel) soundLabel.textContent = playing ? "Sound On" : "Sound";
  if (soundWaves) soundWaves.style.opacity = playing ? "1" : "0.25";
  if (latkanBtn) latkanBtn.classList.toggle("playing", playing);
}

function toggleAmbientSound() {
  if (isAmbientPlaying()) stopAmbientMusic();
  else startAmbientMusic();
  syncSoundButtons();
}

function initSoundControls() {
  const soundPill = document.getElementById("rgw-sound-pill");
  const latkanBtn = document.getElementById("rgw-latkan-btn");
  if (soundPill) soundPill.addEventListener("click", toggleAmbientSound);
  if (latkanBtn) latkanBtn.addEventListener("click", toggleAmbientSound);
}

/* --------------------------------------------------------------------------
   3. Peacock Gateway Opening Sequence
   -------------------------------------------------------------------------- */
function initGateOpening() {
  const overlay = document.getElementById("rgw-gate-overlay");
  const latkanBtn = document.getElementById("rgw-latkan-btn");
  const dock = document.getElementById("rgw-floating-dock");
  const progressBar = document.getElementById("rgw-scroll-progress");
  if (!overlay) return;

  let started = false;
  function openGate() {
    if (started) return;
    started = true;

    playSealChime();
    startAmbientMusic();
    syncSoundButtons();

    overlay.classList.add("is-opening");
    setTimeout(() => overlay.classList.add("is-fading"), 1300);
    setTimeout(() => {
      overlay.classList.add("is-done");
      document.body.classList.remove("rgw-locked");
      if (latkanBtn) latkanBtn.classList.add("visible");
      if (dock) dock.classList.add("visible");
      if (progressBar) progressBar.classList.add("visible");
    }, 2200);
  }

  overlay.addEventListener("click", openGate);
  overlay.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openGate();
    }
  });
}

/* --------------------------------------------------------------------------
   4. Scroll Progress + Section Spy
   -------------------------------------------------------------------------- */
function initScrollProgressAndSpy() {
  const bar = document.getElementById("rgw-scroll-progress");
  function updateProgress() {
    if (!bar) return;
    const doc = document.documentElement;
    const scrollMax = doc.scrollHeight - window.innerHeight;
    const pct = scrollMax > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollMax) * 100)) : 0;
    bar.style.width = `${pct.toFixed(2)}%`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute("data-spy-section");
      if (!id) return;
      document.querySelectorAll("[data-spy-link]").forEach((link) => {
        link.classList.toggle("active", link.getAttribute("data-spy-link") === id);
      });
    });
  }, { rootMargin: "-30% 0px -55% 0px", threshold: 0.01 });

  document.querySelectorAll("[data-spy-section]").forEach((sec) => spyObserver.observe(sec));
}

/* --------------------------------------------------------------------------
   5. Floating Rose Petals
   -------------------------------------------------------------------------- */
function initPetals() {
  const layer = document.getElementById("rgw-petals");
  if (!layer) return;
  const count = window.innerWidth < 640 ? 11 : 16;
  const SVG_NS = "http://www.w3.org/2000/svg";

  for (let i = 0; i < count; i++) {
    const wrap = document.createElement("div");
    wrap.className = "rgw-petal";
    const size = 16 + Math.round(Math.random() * 14);
    const left = Math.random() * 100;
    const duration = 9 + Math.random() * 9;
    const delay = -Math.random() * duration;
    const sway = (Math.random() > 0.5 ? 1 : -1) * (40 + Math.random() * 100);
    const spin = (Math.random() > 0.5 ? 1 : -1) * (240 + Math.random() * 320);

    wrap.style.left = `${left}%`;
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.style.animationDuration = `${duration}s`;
    wrap.style.animationDelay = `${delay}s`;
    wrap.style.setProperty("--sway", `${sway}px`);
    wrap.style.setProperty("--spin", `${spin}deg`);

    const gradId = `rgw-petal-g-${i}`;
    wrap.innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" xmlns="${SVG_NS}">
        <defs>
          <radialGradient id="${gradId}" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stop-color="#ff7f98"/><stop offset="50%" stop-color="#e0244f"/><stop offset="100%" stop-color="#8e0d2c"/>
          </radialGradient>
        </defs>
        <path d="M12 2 C 19 5 22 12 18 18 C 15 22 9 22 6 18 C 2 12 5 5 12 2 Z" fill="url(#${gradId})"/>
        <path d="M12 4 C 10 9 10 14 12 20" stroke="#ffd0da" stroke-width="0.8" fill="none" opacity="0.5"/>
      </svg>`;
    layer.appendChild(wrap);
  }
}

/* --------------------------------------------------------------------------
   6. Story Timeline
   -------------------------------------------------------------------------- */
function renderStoryTimeline(storyList) {
  const host = document.getElementById("rgw-story-timeline");
  if (!host) return;
  if (!storyList || !storyList.length) {
    const storySection = document.getElementById("story");
    if (storySection) storySection.style.display = "none";
    return;
  }
  host.innerHTML = storyList.map((m) => `
    <article class="rgw-story-item rgw-reveal rgw-filigree-card" data-filigree-card>
      <span class="rgw-timeline-dot" aria-hidden="true"></span>
      <span class="rgw-year-badge">${esc(m.year)}</span>
      <div class="rgw-jharokha-box rgw-story-jharokha" data-shutter="auto" data-jharokha-frame data-top="${esc(m.topColor || '#f36b1c')}" data-bottom="${esc(m.bottomColor || '#f8c21b')}" data-rim="#c98a00" data-petal="${esc(m.petalColor || '#e8336d')}" role="button" tabindex="0">
        <div class="rgw-jharokha-photo-slot rgw-story-year-slot">
          <span class="rgw-story-year">${esc(m.year)}</span>
          <div class="rgw-jali-doors"><div class="rgw-jali-door left"></div><div class="rgw-jali-door right"></div></div>
        </div>
      </div>
      <p class="rgw-story-date">${esc(m.date)}</p>
      <h3 class="rgw-story-heading">${esc(m.title)}</h3>
      <p class="rgw-story-desc">${esc(m.description)}</p>
    </article>
  `).join("");

  buildJharokhaFrames();
  buildCornerFiligrees();
  observeScrollElements(host);
}

/* --------------------------------------------------------------------------
   7. Events Scrolls
   -------------------------------------------------------------------------- */
function renderEventsScrolls(events) {
  const host = document.getElementById("rgw-scrolls-list");
  if (!host) return;
  if (!events || !events.length) {
    const eventsSection = document.getElementById("events");
    if (eventsSection) eventsSection.style.display = "none";
    return;
  }
  host.innerHTML = events.map((ev, idx) => `
    <article class="rgw-scroll-card" data-scroll="auto" role="button" tabindex="0">
      <img src="/assets/top.webp" alt="" class="rgw-scroll-top-img" />
      <div class="rgw-scroll-body-wrap">
        <div class="rgw-scroll-body-inner">
          <span class="rgw-scroll-event-num">${esc(ev.number || `Event ${idx + 1}`)}</span>
          <span class="rgw-scroll-lotus" aria-hidden="true">${ev.icon || "🪷"}</span>
          <h3 class="rgw-scroll-event-name">${esc(ev.name)}</h3>
          <p class="rgw-scroll-event-sub">${esc(ev.subtitle || "")}</p>
          <div class="rgw-scroll-meta">
            <div class="rgw-scroll-meta-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              <span>${esc(ev.date ? `${ev.date}${ev.time ? ' · ' + ev.time : ''}` : ev.dateTime || "")}</span>
            </div>
            <div class="rgw-scroll-meta-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>
              <span>${esc(ev.venue || "")}</span>
            </div>
          </div>
          ${ev.dressCode ? `<span class="rgw-dress-label">DRESS CODE</span><span class="rgw-dress-pill">${esc(ev.dressCode)}</span>` : ""}
        </div>
      </div>
      <img src="/assets/bottom.webp" alt="" class="rgw-scroll-bottom-img" />
    </article>
  `).join("");

  observeScrollElements(host);
}

/* --------------------------------------------------------------------------
   8. Countdown Timer
   -------------------------------------------------------------------------- */
function initCountdown(targetDate) {
  const target = targetDate ? targetDate.getTime() : new Date("2027-01-31T19:00:00+05:30").getTime();
  const dEl = document.getElementById("cd-days");
  const hEl = document.getElementById("cd-hours");
  const mEl = document.getElementById("cd-minutes");
  const sEl = document.getElementById("cd-seconds");
  if (!dEl) return;

  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    const diff = Math.max(0, target - Date.now());
    dEl.textContent = pad(Math.floor(diff / 86400000));
    hEl.textContent = pad(Math.floor((diff % 86400000) / 3600000));
    mEl.textContent = pad(Math.floor((diff % 3600000) / 60000));
    sEl.textContent = pad(Math.floor((diff % 60000) / 1000));
  }
  tick();
  setInterval(tick, 1000);
}

/* --------------------------------------------------------------------------
   9. Scratch Card
   -------------------------------------------------------------------------- */
function initScratchCard() {
  const canvas = document.getElementById("rgw-scratch-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let isDrawing = false;
  let cleared = false;

  function paintFoil() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(176, Math.floor(rect.height));
    canvas.width = w;
    canvas.height = h;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#d7ab46");
    grad.addColorStop(0.28, "#f7e097");
    grad.addColorStop(0.5, "#c5922b");
    grad.addColorStop(0.75, "#f3d57d");
    grad.addColorStop(1, "#b47d19");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255, 250, 230, 0.25)";
    for (let i = 0; i < 90; i++) ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);

    ctx.fillStyle = "rgba(85, 45, 5, 0.72)";
    ctx.font = "600 14px Cinzel, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦  SCRATCH TO REVEAL  ✦", w / 2, h / 2);
  }
  paintFoil();

  function getPos(e) {
    const r = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - r.left) / r.width) * canvas.width,
      y: ((clientY - r.top) / r.height) * canvas.height
    };
  }

  function scratchAt(pos) {
    if (cleared) return;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  function checkCleared() {
    if (cleared) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    const step = 16;
    const total = Math.floor(data.length / (4 * step));
    for (let i = 3; i < data.length; i += 4 * step) {
      if (data[i] < 60) transparent++;
    }
    if (transparent / total > 0.38) {
      cleared = true;
      canvas.classList.add("cleared");
      playRevealChime();
      revealDateSummary();
    }
  }

  canvas.addEventListener("pointerdown", (e) => {
    isDrawing = true;
    canvas.setPointerCapture(e.pointerId);
    scratchAt(getPos(e));
  });
  canvas.addEventListener("pointermove", (e) => {
    if (isDrawing) scratchAt(getPos(e));
  });
  canvas.addEventListener("pointerup", () => {
    isDrawing = false;
    checkCleared();
  });
  canvas.addEventListener("pointercancel", () => { isDrawing = false; });
}

/* --------------------------------------------------------------------------
   10. Scroll-Triggered Reveals
   -------------------------------------------------------------------------- */
let sharedScrollObserver = null;

function ensureScrollObserver() {
  if (sharedScrollObserver) return sharedScrollObserver;
  sharedScrollObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      if (el.classList.contains("rgw-reveal")) el.classList.add("is-visible");
      if (el.hasAttribute("data-shutter")) {
        setTimeout(() => {
          el.classList.add("is-shutter-open");
          if (el.id === "rgw-date-shutter") revealDateSummary();
        }, 220);
      }
      if (el.hasAttribute("data-scroll")) {
        setTimeout(() => el.classList.add("is-unrolled"), 180);
      }
      sharedScrollObserver.unobserve(el);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -30px 0px" });
  return sharedScrollObserver;
}

function observeScrollElements(root = document) {
  const obs = ensureScrollObserver();
  root.querySelectorAll(".rgw-reveal, [data-shutter], [data-scroll]").forEach((el) => obs.observe(el));

  root.querySelectorAll("[data-shutter]").forEach((el) => {
    if (el.dataset.boundShutter) return;
    el.dataset.boundShutter = "1";
    const toggle = () => {
      el.classList.toggle("is-shutter-open");
      if (el.id === "rgw-date-shutter" && el.classList.contains("is-shutter-open")) {
        playRevealChime();
        revealDateSummary();
      }
    };
    el.addEventListener("click", toggle);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  });

  root.querySelectorAll("[data-scroll]").forEach((el) => {
    if (el.dataset.boundScroll) return;
    el.dataset.boundScroll = "1";
    el.addEventListener("click", () => el.classList.toggle("is-unrolled"));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.classList.toggle("is-unrolled"); }
    });
  });
}

/* --------------------------------------------------------------------------
   11. Gallery + Lightbox
   -------------------------------------------------------------------------- */
function renderGallery() {
  const stage = document.getElementById("rgw-gallery-stage");
  const thumbsHost = document.getElementById("rgw-gallery-thumbs");
  const captionEl = document.getElementById("rgw-gallery-caption");
  const counterEl = document.getElementById("rgw-gallery-counter");
  const prevBtn = document.getElementById("rgw-gallery-prev");
  const nextBtn = document.getElementById("rgw-gallery-next");
  if (!stage || !thumbsHost || !state.gallery.length) {
    const momentsSection = document.getElementById("moments");
    if (momentsSection && !state.gallery.length) momentsSection.style.display = "none";
    return;
  }

  stage.innerHTML = "";
  thumbsHost.innerHTML = "";
  const photos = state.gallery;

  let pointerStartX = 0;
  let pointerMoved = false;

  const cards = photos.map((p, i) => {
    const card = document.createElement("div");
    card.className = "rgw-gallery-card";
    const imgSrc = p.src.startsWith("http") ? p.src : p.src.replace("./", "/");
    card.innerHTML = `<div class="rgw-gallery-photo-wrap"><img src="${imgSrc}" alt="${esc(p.title)}" loading="lazy"/></div>${makeGildedFrameSvg(i)}`;

    card.addEventListener("pointerdown", (e) => { pointerStartX = e.clientX; pointerMoved = false; });
    card.addEventListener("pointermove", (e) => { if (Math.abs(e.clientX - pointerStartX) > 10) pointerMoved = true; });
    card.addEventListener("click", () => {
      if (pointerMoved) return;
      if (i !== state.activeGalleryIdx) goTo(i);
      else openLightbox(i);
    });
    stage.appendChild(card);

    const thumb = document.createElement("button");
    thumb.type = "button";
    thumb.className = "rgw-thumb-btn";
    thumb.setAttribute("aria-label", `View ${p.title}`);
    thumb.innerHTML = `<img src="${imgSrc}" alt="" />`;
    thumb.addEventListener("click", () => goTo(i));
    thumbsHost.appendChild(thumb);

    return { card, thumb };
  });

  function updateCarousel() {
    const n = photos.length;
    cards.forEach(({ card, thumb }, i) => {
      card.className = "rgw-gallery-card";
      const diff = (i - state.activeGalleryIdx + n) % n;
      if (diff === 0) card.classList.add("pos-center");
      else if (diff === 1) card.classList.add("pos-right");
      else if (diff === n - 1) card.classList.add("pos-left");
      else if (diff <= n / 2) card.classList.add("pos-hidden-right");
      else card.classList.add("pos-hidden-left");
      thumb.classList.toggle("active", i === state.activeGalleryIdx);
    });
    captionEl.textContent = photos[state.activeGalleryIdx].title;
    counterEl.textContent = `${String(state.activeGalleryIdx + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
  }

  function goTo(idx) {
    state.activeGalleryIdx = (idx + photos.length) % photos.length;
    updateCarousel();
    if (state.lightboxOpen) syncLightbox();
  }

  prevBtn.onclick = () => goTo(state.activeGalleryIdx - 1);
  nextBtn.onclick = () => goTo(state.activeGalleryIdx + 1);

  let touchX = 0;
  stage.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) goTo(dx > 0 ? state.activeGalleryIdx - 1 : state.activeGalleryIdx + 1);
  }, { passive: true });

  window._rgwGalleryGoTo = goTo;
  updateCarousel();
}

function syncLightbox() {
  const photos = state.gallery;
  if (!photos.length) return;
  const p = photos[state.activeGalleryIdx];
  const imgSrc = p.src.startsWith("http") ? p.src : p.src.replace("./", "/");
  document.getElementById("rgw-lb-img").src = imgSrc;
  document.getElementById("rgw-lb-img").alt = p.title;
  document.getElementById("rgw-lb-caption").textContent = p.title;
  document.getElementById("rgw-lb-count").textContent = `${String(state.activeGalleryIdx + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
}

function openLightbox(idx) {
  state.activeGalleryIdx = idx;
  state.lightboxOpen = true;
  syncLightbox();
  document.getElementById("rgw-lightbox").classList.add("open");
}

function closeLightbox() {
  state.lightboxOpen = false;
  document.getElementById("rgw-lightbox").classList.remove("open");
}

function initLightboxControls() {
  const lb = document.getElementById("rgw-lightbox");
  const closeBtn = document.getElementById("rgw-lb-close");
  const prevBtn = document.getElementById("rgw-lb-prev");
  const nextBtn = document.getElementById("rgw-lb-next");
  if (!lb) return;

  closeBtn.addEventListener("click", closeLightbox);
  prevBtn.addEventListener("click", () => window._rgwGalleryGoTo && window._rgwGalleryGoTo(state.activeGalleryIdx - 1));
  nextBtn.addEventListener("click", () => window._rgwGalleryGoTo && window._rgwGalleryGoTo(state.activeGalleryIdx + 1));

  lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });

  document.addEventListener("keydown", (e) => {
    if (!state.lightboxOpen) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft" && window._rgwGalleryGoTo) window._rgwGalleryGoTo(state.activeGalleryIdx - 1);
    if (e.key === "ArrowRight" && window._rgwGalleryGoTo) window._rgwGalleryGoTo(state.activeGalleryIdx + 1);
  });
}

/* --------------------------------------------------------------------------
   12. RSVP Form
   -------------------------------------------------------------------------- */
function initRSVP() {
  const form = document.getElementById("rgw-rsvp-form");
  const status = document.getElementById("rgw-rsvp-status");
  const guestsRow = document.getElementById("rgw-guests-row");
  const ceremoniesField = document.getElementById("rgw-ceremonies-field");
  const countEl = document.getElementById("guest-count");
  const minusBtn = document.getElementById("guest-minus");
  const plusBtn = document.getElementById("guest-plus");
  if (!form) return;

  let attending = "accept";
  let guests = 1;

  document.querySelectorAll("[data-attend]").forEach((btn) => {
    btn.addEventListener("click", () => {
      attending = btn.getAttribute("data-attend");
      document.querySelectorAll("[data-attend]").forEach((b) => b.classList.toggle("is-active", b === btn));
      const isAccept = attending === "accept";
      guestsRow.style.opacity = isAccept ? "1" : "0.45";
      ceremoniesField.style.opacity = isAccept ? "1" : "0.45";
    });
  });

  document.querySelectorAll("#rgw-ceremony-chips .rgw-ceremony-chip").forEach((chip) => {
    const input = chip.querySelector("input");
    chip.addEventListener("click", () => {
      setTimeout(() => chip.classList.toggle("checked", input.checked), 0);
    });
  });

  minusBtn.addEventListener("click", () => { if (guests > 1) { guests--; countEl.textContent = guests; } });
  plusBtn.addEventListener("click", () => { if (guests < 12) { guests++; countEl.textContent = guests; } });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("rsvp-name").value.trim();
    const blessings = document.getElementById("rsvp-blessings").value.trim();
    const ceremonies = Array.from(document.querySelectorAll("#rgw-ceremony-chips input:checked")).map((i) => i.value);
    if (!name) return;

    try {
      const res = await fetch(`/api/public/invite/${SLUG}/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, attending, guests, ceremonies, blessings })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit RSVP");

      status.textContent = attending === "accept"
        ? `Thank you, ${name}! Your RSVP for ${guests} ${guests === 1 ? "guest" : "guests"} is saved.`
        : `Thank you, ${name}. Your response is saved — we appreciate your warm blessings.`;
      status.classList.add("show");
      form.reset();
      guests = 1;
      countEl.textContent = "1";
      document.querySelectorAll("#rgw-ceremony-chips .rgw-ceremony-chip").forEach((c) => {
        c.querySelector("input").checked = true;
        c.classList.add("checked");
      });
    } catch (err) {
      status.textContent = err.message || "Unable to save RSVP right now.";
      status.classList.add("show");
    }
  });
}

/* --------------------------------------------------------------------------
   13. Wishes Wall
   -------------------------------------------------------------------------- */
function renderWishes() {
  const grid = document.getElementById("rgw-wishes-grid");
  if (!grid) return;
  grid.innerHTML = "";

  state.wishes.forEach((w) => {
    const item = document.createElement("div");
    item.className = "rgw-wish-item";
    const isBlessed = state.blessedWishes.has(w.id);

    const textEl = document.createElement("p");
    textEl.className = "rgw-wish-text";
    textEl.textContent = `"${w.message}"`;

    const foot = document.createElement("div");
    foot.className = "rgw-wish-foot";

    const meta = document.createElement("div");
    meta.className = "rgw-wish-meta";
    const authorEl = document.createElement("span");
    authorEl.className = "rgw-wish-author";
    authorEl.textContent = `— ${w.name}`;
    const relEl = document.createElement("span");
    relEl.className = "rgw-wish-relation";
    relEl.textContent = w.relation || "Well-Wisher";
    meta.append(authorEl, relEl);

    const blessBtn = document.createElement("button");
    blessBtn.type = "button";
    blessBtn.className = `rgw-bless-btn${isBlessed ? " blessed" : ""}`;
    blessBtn.setAttribute("aria-label", `Send blessing to ${w.name}'s wish`);
    blessBtn.innerHTML = `<span aria-hidden="true">❤️</span><span>${w.blessings || 0}</span>`;
    blessBtn.addEventListener("click", () => {
      if (state.blessedWishes.has(w.id)) return;
      state.blessedWishes.add(w.id);
      localStorage.setItem("rgw_blessed_wishes", JSON.stringify([...state.blessedWishes]));
      blessBtn.classList.add("blessed");
    });

    foot.append(meta, blessBtn);
    item.append(textEl, foot);
    grid.appendChild(item);
  });
}

function initWishesForm() {
  const form = document.getElementById("rgw-wish-form");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("wish-name").value.trim();
    const relation = document.getElementById("wish-relation").value;
    const message = document.getElementById("wish-msg").value.trim();
    if (!name || !message) return;

    try {
      const res = await fetch(`/api/public/invite/${SLUG}/wish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, relation, message })
      });
      const data = await res.json();
      if (res.ok && data.wish) {
        state.wishes.unshift(data.wish);
        renderWishes();
        form.reset();
      }
    } catch (_) {}
  });
}

/* --------------------------------------------------------------------------
   14. Sidebar Actions + Calendar
   -------------------------------------------------------------------------- */
function initSidebarAndHashtagActions() {
  const hashBtn = document.getElementById("rgw-hashtag-btn");
  const toast = document.getElementById("rgw-copy-toast");
  if (hashBtn && toast) {
    hashBtn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(state.settings.hashtag); } catch (_) {}
      toast.textContent = `Copied ${state.settings.hashtag} to clipboard`;
      toast.classList.add("show");
      setTimeout(() => toast.classList.remove("show"), 2200);
    });
  }

  const copyLinkBtn = document.getElementById("side-copy-link");
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(window.location.href); } catch (_) {}
      const orig = copyLinkBtn.textContent;
      copyLinkBtn.textContent = "Copied!";
      setTimeout(() => { copyLinkBtn.textContent = orig; }, 2000);
    });
  }

  const addCalBtn = document.getElementById("side-add-cal");
  if (addCalBtn) {
    addCalBtn.addEventListener("click", () => {
      const inv = state.invite;
      if (!inv) return;
      const gf = inv.groomFirst || inv.groomFirstName || "Groom";
      const bf = inv.brideFirst || inv.brideFirstName || "Bride";
      const wd = inv.weddingDate ? new Date(inv.weddingDate) : new Date("2027-01-31T19:00:00+05:30");
      const dtStart = wd.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      const dtEnd = new Date(wd.getTime() + 5 * 3600000).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      const venue = inv.events && inv.events.length > 0
        ? `${inv.events[inv.events.length - 1].venue}, ${inv.events[inv.events.length - 1].venueAddress || ""}`
        : "Wedding Venue";

      const ics = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Invitelyy//Wedding//EN", "BEGIN:VEVENT",
        `UID:${SLUG}@invitelyy.com`,
        `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
        `DTSTART:${dtStart}`, `DTEND:${dtEnd}`,
        `SUMMARY:${gf} & ${bf}'s Wedding`, `LOCATION:${venue}`,
        `DESCRIPTION:You are warmly invited to celebrate the wedding of ${gf} & ${bf}.`,
        "END:VEVENT", "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${gf}-${bf}-Wedding.ics`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  }
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  detectEmbedMode();
  buildOrnateDividers();
  buildDateMirrors();
  buildCountdownFrames();
  buildJharokhaFrames();
  buildCornerFiligrees();
  buildCompasses();

  initThemeSwitcher();
  initSoundControls();
  initGateOpening();
  initScrollProgressAndSpy();
  initPetals();
  initCountdown();
  initScratchCard();
  observeScrollElements(document);
  initLightboxControls();
  initRSVP();
  initWishesForm();
  initSidebarAndHashtagActions();

  loadInviteData();
});
