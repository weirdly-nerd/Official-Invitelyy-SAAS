/* ==========================================================================
   The Royal Lotus — Upgraded Interactive Wedding Invitation App
   ========================================================================== */

import { PALETTES, applyPalette, isValidPalette } from "/lib/themes.js";
import {
  playSealChime,
  playRevealChime,
  startAmbientMusic,
  stopAmbientMusic
} from "/lib/sound.js";
import { buildOrnateDividers, buildCornerFiligrees } from "/lib/ornaments.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const INVITE_SLUG = "royal-lotus";
const BLESSED_STORAGE_KEY = "rlo_blessed_wishes";

const DEFAULT_STORY = [
  {
    year: "2019",
    date: "MARCH 2019",
    title: "We First Met",
    description: "A mutual friend's birthday party in Delhi — Rahul spilled chai on Priya's dupatta."
  },
  {
    year: "2021",
    date: "JUNE 2021",
    title: "First Trip Together",
    description: "A weekend in Manali that turned into a week — neither of us wanted to come back."
  },
  {
    year: "2025",
    date: "DECEMBER 2025",
    title: "The Proposal",
    description: "On a rooftop in Udaipur, under fairy lights, with both families secretly watching."
  }
];

const DEFAULT_EVENTS = [
  { id: "haldi", name: "Haldi", subtitle: "Family only", dateTime: "Thu, 28 Jan 2027 · 10:00 AM", venue: "Sharma Residence", dressCode: "Yellow" },
  { id: "mehndi", name: "Mehndi", subtitle: "Henna, folk songs and the sweetest of colours", dateTime: "Fri, 29 Jan 2027 · 4:00 PM", venue: "The Grand Lawns", dressCode: "Green & Gold" },
  { id: "sangeet", name: "Sangeet", subtitle: "An evening of music, dance and family stories", dateTime: "Sat, 30 Jan 2027 · 7:00 PM", venue: "The Grand Lawns", dressCode: "Festive Indo-Western" },
  { id: "wedding", name: "Wedding", subtitle: "Sacred pheras and divine vows before the holy fire", dateTime: "Sun, 31 Jan 2027 · 7:00 PM", venue: "Shubh Vivah Banquet Hall", dressCode: "Traditional Formal" },
  { id: "reception", name: "Reception", subtitle: "A grand evening to bless the newlyweds", dateTime: "Mon, 1 Feb 2027 · 8:00 PM", venue: "Shubh Vivah Banquet Hall", dressCode: "Formal" }
];

const DEFAULT_GALLERY = [
  { src: "/assets/01.webp", title: "The Sacred Temple" },
  { src: "/assets/02.webp", title: "The Groom" },
  { src: "/assets/03.webp", title: "The Bride" },
  { src: "/assets/04.webp", title: "The Wedding Mandap" },
  { src: "/assets/05.webp", title: "Peacock Pavilion" },
  { src: "/assets/06.webp", title: "Royal Lotus Lake" },
  { src: "/assets/07.webp", title: "Golden Sunrise" },
  { src: "/assets/08.webp", title: "Heritage Palace" }
];

const DEFAULT_WISHES = [
  { id: "wish-1", name: "Anjali Mehta", relation: "Priya's college friend", message: "So happy for you both! Wishing you a lifetime of love and laughter.", blessings: 14 },
  { id: "wish-2", name: "Vikram Singh", relation: "Rahul's cousin", message: "Finally! Can't wait to dance at your sangeet, bhai.", blessings: 9 },
  { id: "wish-3", name: "The Kapoor Family", relation: "Family friends", message: "May your journey together be as beautiful as your love story.", blessings: 21 }
];

let toastTimer = null;
let inviteData = {
  groomName: "Rahul Verma",
  groomFirst: "Rahul",
  groomParents: "Suresh & Anita Verma",
  brideName: "Priya Sharma",
  brideFirst: "Priya",
  brideParents: "Rakesh & Sunita Sharma",
  monogram: "RP",
  weddingDateDisplay: "SUNDAY, 31 JANUARY 2027",
  weddingDateShort: "31 January 2027",
  weddingTime: "7:00 PM onwards",
  weddingIso: "2027-01-31T19:00:00+05:30",
  primaryVenue: "Shubh Vivah Banquet Hall, MG Road, Gurugram",
  story: DEFAULT_STORY,
  events: DEFAULT_EVENTS,
  gallery: DEFAULT_GALLERY
};
let settingsData = {
  defaultPalette: "royal-lotus",
  hashtag: "#RahulWedsPriya",
  coupleQuote: "With the blessings of our elders — Rahul & Priya."
};
let galleryPhotos = [...DEFAULT_GALLERY];
let currentPalette = "royal-lotus";
let activeGalleryIdx = 0;
let modalMode = null; // "gallery" | "map"
let revealObs = null;
let curtainOpened = false;
let dateRevealed = false;

/* --------------------------------------------------------------------------
   Utilities
   -------------------------------------------------------------------------- */
function normalizeAssetPath(src) {
  if (!src) return "";
  return src.startsWith("./") ? `/${src.slice(2)}` : src;
}

function showToast(message) {
  const toast = document.getElementById("rlo-toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function getBlessedSet() {
  try {
    const raw = JSON.parse(localStorage.getItem(BLESSED_STORAGE_KEY) || "[]");
    return new Set(Array.isArray(raw) ? raw : []);
  } catch (_) {
    return new Set();
  }
}

function saveBlessedSet(set) {
  try {
    localStorage.setItem(BLESSED_STORAGE_KEY, JSON.stringify([...set]));
  } catch (_) {
    /* ignore quota errors */
  }
}

function detectEmbedMode() {
  const params = new URLSearchParams(window.location.search);
  const embedded = params.get("embed") === "1" || params.get("preview") === "1" || window.self !== window.top;
  if (embedded) {
    document.body.classList.add("rlo-embedded");
  }
  return embedded;
}

/* --------------------------------------------------------------------------
   1. Multi-Palette Theme Switcher
   -------------------------------------------------------------------------- */
function renderThemeOptions() {
  const container = document.getElementById("rlo-theme-options");
  if (!container) return;
  container.innerHTML = "";

  PALETTES.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rlo-theme-option";
    btn.setAttribute("role", "menuitemradio");
    btn.setAttribute("aria-checked", p.id === currentPalette ? "true" : "false");
    btn.classList.toggle("active", p.id === currentPalette);

    const label = document.createElement("span");
    label.textContent = p.name;

    const swatches = document.createElement("span");
    swatches.className = "rlo-swatches";
    p.swatches.forEach((hex) => {
      const dot = document.createElement("i");
      dot.style.backgroundColor = hex;
      swatches.appendChild(dot);
    });

    btn.append(label, swatches);
    btn.addEventListener("click", () => {
      currentPalette = applyPalette(p.id);
      renderThemeOptions();
      const popover = document.getElementById("rlo-theme-popover");
      const pill = document.getElementById("rlo-theme-pill");
      if (popover) popover.classList.remove("open");
      if (pill) pill.setAttribute("aria-expanded", "false");
      showToast(`Palette switched to ${p.name}`);
    });
    container.appendChild(btn);
  });
}

function initThemeSwitcher() {
  const pill = document.getElementById("rlo-theme-pill");
  const popover = document.getElementById("rlo-theme-popover");
  if (!pill || !popover) return;

  renderThemeOptions();

  pill.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = popover.classList.toggle("open");
    pill.setAttribute("aria-expanded", String(isOpen));
  });

  document.addEventListener("click", (e) => {
    if (!popover.classList.contains("open")) return;
    if (!popover.contains(e.target) && e.target !== pill) {
      popover.classList.remove("open");
      pill.setAttribute("aria-expanded", "false");
    }
  });
}

/* --------------------------------------------------------------------------
   2. Web Audio Sound Controls
   -------------------------------------------------------------------------- */
function updateSoundUI(playing) {
  const pill = document.getElementById("rlo-sound-pill");
  const label = document.getElementById("rlo-sound-label");
  if (pill) {
    pill.classList.toggle("is-active", playing);
    pill.setAttribute("aria-pressed", String(playing));
  }
  if (label) {
    label.textContent = playing ? "Sound On" : "Sound";
  }
}

function initSoundControls() {
  const pill = document.getElementById("rlo-sound-pill");
  if (!pill) return;
  pill.addEventListener("click", () => {
    const currentlyActive = pill.classList.contains("is-active");
    if (currentlyActive) {
      stopAmbientMusic();
      updateSoundUI(false);
    } else {
      startAmbientMusic();
      updateSoundUI(true);
    }
  });
}

/* --------------------------------------------------------------------------
   3. Entrance Curtain ("Tap to Enter")
   -------------------------------------------------------------------------- */
function initCurtain() {
  const curtain = document.getElementById("rlo-curtain");
  const dock = document.getElementById("rlo-floating-dock");
  const progress = document.getElementById("rlo-scroll-progress");

  function openCurtain() {
    if (curtainOpened) return;
    curtainOpened = true;

    playSealChime();
    startAmbientMusic();
    updateSoundUI(true);

    if (curtain) {
      curtain.classList.add("is-opening");
      window.setTimeout(() => curtain.classList.add("is-done"), 950);
    }
    document.body.classList.remove("rlo-locked");
    window.setTimeout(() => {
      document.body.classList.add("rlo-entered");
      if (dock) dock.classList.add("visible");
      if (progress) progress.classList.add("visible");
    }, 220);
  }

  if (!curtain) {
    curtainOpened = true;
    document.body.classList.remove("rlo-locked");
    document.body.classList.add("rlo-entered");
    if (dock) dock.classList.add("visible");
    if (progress) progress.classList.add("visible");
    return;
  }

  curtain.addEventListener("click", openCurtain);
  curtain.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openCurtain();
    }
  });
}

/* --------------------------------------------------------------------------
   4. Falling Rose Petals
   -------------------------------------------------------------------------- */
function initPetals() {
  const layer = document.getElementById("rlo-petals");
  if (!layer) return;

  const count = window.innerWidth < 640 ? 14 : 20;
  for (let i = 0; i < count; i++) {
    const wrap = document.createElement("div");
    wrap.className = "rlo-petal";
    const size = 14 + Math.round(Math.random() * 14);
    const left = Math.random() * 100;
    const duration = 10 + Math.random() * 9;
    const delay = -Math.random() * duration;
    const sway = (Math.random() > 0.5 ? 1 : -1) * (35 + Math.random() * 90);
    const spin = (Math.random() > 0.5 ? 1 : -1) * (200 + Math.random() * 320);
    const gradId = i % 2 === 0 ? "r1fb" : "r1fr";

    wrap.style.left = `${left}%`;
    wrap.style.width = `${size}px`;
    wrap.style.height = `${Math.round(size * 1.2)}px`;
    wrap.style.animationDuration = `${duration}s`;
    wrap.style.animationDelay = `${delay}s`;
    wrap.style.setProperty("--sway", `${sway}px`);
    wrap.style.setProperty("--spin", `${spin}deg`);

    wrap.innerHTML = `
      <svg viewBox="0 0 20 24" style="display:block;width:100%;height:100%;overflow:visible;" aria-hidden="true" xmlns="${SVG_NS}">
        <path d="M10 23C4 19.2 0.2 13.4 1.6 7.6 2.9 2.6 7 0.6 10 3.2 13 0.6 17.1 2.6 18.4 7.6 19.8 13.4 16 19.2 10 23Z" fill="url(#${gradId})"/>
        <path d="M10 21C9.4 15 9.6 9.6 10 5" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="0.7" stroke-linecap="round"/>
      </svg>`;
    layer.appendChild(wrap);
  }
}

/* --------------------------------------------------------------------------
   5. Gold Scroll Progress Bar & Section ScrollSpy
   -------------------------------------------------------------------------- */
function initScrollProgressAndSpy() {
  const bar = document.getElementById("rlo-scroll-progress");

  function updateProgress() {
    if (!bar) return;
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
    bar.style.width = `${pct.toFixed(2)}%`;
  }

  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  const sections = [...document.querySelectorAll("[data-spy-section]")];
  const links = [...document.querySelectorAll("[data-spy-link]")];
  if (!sections.length || !links.length) return;

  function setActiveSection(id) {
    links.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("data-spy-link") === id);
    });
  }

  function updateSpyFromScroll() {
    const threshold = window.innerHeight * 0.38;
    let activeId = sections[0].getAttribute("data-spy-section");
    for (const sec of sections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= threshold) {
        activeId = sec.getAttribute("data-spy-section");
      }
    }
    setActiveSection(activeId);
  }

  let spyRaf = 0;
  function scheduleSpy() {
    if (spyRaf) return;
    spyRaf = window.requestAnimationFrame(() => {
      spyRaf = 0;
      updateSpyFromScroll();
    });
  }

  window.addEventListener("scroll", scheduleSpy, { passive: true });
  window.addEventListener("resize", scheduleSpy);
  updateSpyFromScroll();
}

/* --------------------------------------------------------------------------
   6. Render Dynamic Sections (Story Timeline, Events Scrolls, Ceremony Chips)
   -------------------------------------------------------------------------- */
function renderStoryTimeline(storyList) {
  const host = document.getElementById("rlo-story-timeline");
  if (!host) return;
  const items = Array.isArray(storyList) && storyList.length ? storyList : DEFAULT_STORY;
  host.innerHTML = "";

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "rlo-story-card rlo-reveal rlo-filigree-card";
    card.setAttribute("data-filigree-card", "");

    const dot = document.createElement("span");
    dot.className = "rlo-timeline-dot";
    dot.setAttribute("aria-hidden", "true");

    const inner = document.createElement("div");
    inner.className = "rlo-story-inner";

    const topRow = document.createElement("div");
    topRow.className = "rlo-story-top-row";

    const badge = document.createElement("span");
    badge.className = "rlo-year-badge";
    const yearMatch = String(item.year || item.date || "").match(/\d{4}/);
    badge.textContent = item.year || (yearMatch ? yearMatch[0] : "LOVE");

    const dateEl = document.createElement("p");
    dateEl.className = "rlo-story-date";
    dateEl.textContent = item.date || "";

    topRow.append(badge, dateEl);

    const titleEl = document.createElement("h3");
    titleEl.className = "rlo-story-title";
    titleEl.textContent = item.title || "";

    const descEl = document.createElement("p");
    descEl.className = "rlo-story-desc";
    descEl.textContent = item.description || "";

    inner.append(topRow, titleEl, descEl);
    card.append(dot, inner);
    host.appendChild(card);
  });

  buildCornerFiligrees();
  observeScrollElements();
}

function splitDateAndTime(dateTimeStr) {
  const raw = String(dateTimeStr || "");
  if (raw.includes("·")) {
    const parts = raw.split("·").map((s) => s.trim());
    return { date: parts[0] || raw, time: parts.slice(1).join(" · ") || "" };
  }
  return { date: raw, time: "" };
}

function renderEventsScrolls(eventsList) {
  const stack = document.getElementById("rlo-scrolls-stack");
  if (!stack) return;
  const items = Array.isArray(eventsList) && eventsList.length ? eventsList : DEFAULT_EVENTS;
  stack.innerHTML = "";

  const calSvg = `<svg xmlns="${SVG_NS}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="rlo-meta-svg"><path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/></svg>`;
  const clockSvg = `<svg xmlns="${SVG_NS}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="rlo-meta-svg"><circle cx="12" cy="12" r="10"/><path d="M12 6v6h4"/></svg>`;
  const pinSvg = `<svg xmlns="${SVG_NS}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="rlo-meta-svg"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>`;

  items.forEach((ev) => {
    const { date, time } = splitDateAndTime(ev.dateTime);
    const article = document.createElement("article");
    article.className = "rlo-scroll-card";
    article.setAttribute("data-scroll", "");
    article.setAttribute("tabindex", "0");
    article.setAttribute("role", "button");
    article.setAttribute("aria-label", `${ev.name} Celebration Scroll`);

    const clip = document.createElement("div");
    clip.className = "rlo-scroll-clip";

    const bg = document.createElement("img");
    bg.src = "/assets/scroll.webp";
    bg.alt = "";
    bg.className = "rlo-scroll-bg";

    const content = document.createElement("div");
    content.className = "rlo-scroll-content";

    const nameEl = document.createElement("h3");
    nameEl.className = "rlo-scroll-name";
    nameEl.textContent = ev.name;

    const subEl = document.createElement("p");
    subEl.className = "rlo-scroll-sub";
    subEl.textContent = ev.subtitle || "";

    const metaEl = document.createElement("div");
    metaEl.className = "rlo-scroll-meta";

    const pDate = document.createElement("p");
    pDate.innerHTML = calSvg;
    const sDate = document.createElement("span");
    sDate.textContent = date;
    pDate.appendChild(sDate);
    metaEl.appendChild(pDate);

    if (time) {
      const pTime = document.createElement("p");
      pTime.innerHTML = clockSvg;
      const sTime = document.createElement("span");
      sTime.textContent = time;
      pTime.appendChild(sTime);
      metaEl.appendChild(pTime);
    }

    const pVenue = document.createElement("p");
    pVenue.innerHTML = pinSvg;
    const sVenue = document.createElement("span");
    sVenue.textContent = ev.venue || "";
    pVenue.appendChild(sVenue);
    metaEl.appendChild(pVenue);

    const dressPill = document.createElement("span");
    dressPill.className = "rlo-dress-pill";
    dressPill.textContent = `Dress Code · ${ev.dressCode || "Festive"}`;

    content.append(nameEl, subEl, metaEl, dressPill);
    clip.append(bg, content);

    const roller = document.createElement("img");
    roller.src = "/assets/scroll-roller.webp";
    roller.alt = "";
    roller.className = "rlo-scroll-roller-bottom";
    roller.setAttribute("aria-hidden", "true");

    article.append(clip, roller);
    article.addEventListener("click", () => article.classList.toggle("is-unrolled"));
    article.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        article.classList.toggle("is-unrolled");
      }
    });

    stack.appendChild(article);
  });

  observeScrollElements();
}

function renderCeremonyChips(eventsList) {
  const wrap = document.getElementById("rlo-ceremony-chips");
  if (!wrap) return;
  const items = Array.isArray(eventsList) && eventsList.length ? eventsList : DEFAULT_EVENTS;
  wrap.innerHTML = "";

  items.forEach((ev) => {
    const label = document.createElement("label");
    label.className = "rlo-ceremony-chip checked";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "ceremonies";
    input.value = ev.id || ev.name;
    input.checked = true;
    input.addEventListener("change", () => {
      label.classList.toggle("checked", input.checked);
    });

    const span = document.createElement("span");
    span.textContent = ev.name;

    label.append(input, span);
    wrap.appendChild(label);
  });
}

/* --------------------------------------------------------------------------
   7. Scroll Reveal & Scroll Unroll Observer
   -------------------------------------------------------------------------- */
function observeScrollElements() {
  if (!revealObs) {
    revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          if (el.classList.contains("rlo-reveal")) {
            el.classList.add("is-visible");
          }
          if (el.hasAttribute("data-scroll")) {
            window.setTimeout(() => el.classList.add("is-unrolled"), 150);
          }
          revealObs.unobserve(el);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -28px 0px" }
    );
  }

  document.querySelectorAll(".rlo-reveal:not(.is-visible), [data-scroll]:not(.is-unrolled)").forEach((el) => {
    revealObs.observe(el);
  });
}

/* --------------------------------------------------------------------------
   8. Live Countdown & Save the Date Scratch Card
   -------------------------------------------------------------------------- */
function initCountdown() {
  const dEl = document.getElementById("cd-days");
  const hEl = document.getElementById("cd-hours");
  const mEl = document.getElementById("cd-minutes");
  const sEl = document.getElementById("cd-seconds");
  if (!dEl || !hEl || !mEl || !sEl) return;

  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  function tick() {
    const targetMs = new Date(inviteData.weddingIso || "2027-01-31T19:00:00+05:30").getTime();
    const diff = Math.max(0, targetMs - Date.now());
    dEl.textContent = pad(Math.floor(diff / 86400000));
    hEl.textContent = pad(Math.floor((diff % 86400000) / 3600000));
    mEl.textContent = pad(Math.floor((diff % 3600000) / 60000));
    sEl.textContent = pad(Math.floor((diff % 60000) / 1000));
  }

  tick();
  window.setInterval(tick, 1000);
}

function revealDateSummary() {
  if (dateRevealed) return;
  dateRevealed = true;
  const sideStatus = document.getElementById("side-date-status");
  if (sideStatus) {
    sideStatus.textContent = `${inviteData.weddingDateShort} · ${inviteData.weddingTime}`;
  }
}

function initScratchCard() {
  const canvas = document.getElementById("rlo-scratch-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let isDrawing = false;
  let cleared = false;

  function paintFoil() {
    if (cleared) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(150, Math.floor(rect.height));
    canvas.width = w;
    canvas.height = h;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#d8af56");
    grad.addColorStop(0.28, "#f6e09e");
    grad.addColorStop(0.5, "#c9973b");
    grad.addColorStop(0.75, "#f2d684");
    grad.addColorStop(1, "#b88227");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255, 250, 232, 0.28)";
    for (let i = 0; i < 80; i++) {
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }

    ctx.fillStyle = "rgba(76, 38, 12, 0.78)";
    ctx.font = '500 14px "Marcellus", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦  SCRATCH TO REVEAL  ✦", w / 2, h / 2);
  }

  paintFoil();
  window.addEventListener("resize", paintFoil);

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
    if (total > 0 && transparent / total > 0.36) {
      cleared = true;
      canvas.classList.add("cleared");
      playRevealChime();
      revealDateSummary();
      showToast(`Save the Date revealed: ${inviteData.weddingDateShort}`);
    }
  }

  canvas.addEventListener("pointerdown", (e) => {
    isDrawing = true;
    canvas.setPointerCapture(e.pointerId);
    scratchAt(getPos(e));
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!isDrawing) return;
    scratchAt(getPos(e));
  });
  canvas.addEventListener("pointerup", () => {
    isDrawing = false;
    checkCleared();
  });
  canvas.addEventListener("pointercancel", () => {
    isDrawing = false;
  });
}

/* --------------------------------------------------------------------------
   9. Gallery Carousel & Full-Screen Lightbox (#moments + Venue Map Modal)
   -------------------------------------------------------------------------- */
function openGalleryLightbox(idx) {
  const modal = document.getElementById("rlo-lightbox");
  const media = document.getElementById("rlo-lb-media");
  const caption = document.getElementById("rlo-lb-caption");
  const count = document.getElementById("rlo-lb-count");
  const prev = document.getElementById("rlo-lb-prev");
  const next = document.getElementById("rlo-lb-next");
  if (!modal || !media || !galleryPhotos.length) return;

  modalMode = "gallery";
  activeGalleryIdx = (idx + galleryPhotos.length) % galleryPhotos.length;
  const item = galleryPhotos[activeGalleryIdx];
  media.innerHTML = "";
  const img = document.createElement("img");
  img.className = "rlo-lightbox-img";
  img.src = normalizeAssetPath(item.src);
  img.alt = item.title || "Wedding moment";
  media.appendChild(img);
  if (caption) caption.textContent = item.title || "";
  if (count) count.textContent = `${activeGalleryIdx + 1} / ${galleryPhotos.length}`;
  if (prev) prev.classList.remove("hidden");
  if (next) next.classList.remove("hidden");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function openMapLightbox(embedUrl, title) {
  const modal = document.getElementById("rlo-lightbox");
  const media = document.getElementById("rlo-lb-media");
  const caption = document.getElementById("rlo-lb-caption");
  const count = document.getElementById("rlo-lb-count");
  const prev = document.getElementById("rlo-lb-prev");
  const next = document.getElementById("rlo-lb-next");
  if (!modal || !media) return;

  modalMode = "map";
  media.innerHTML = "";
  const iframe = document.createElement("iframe");
  iframe.className = "rlo-lightbox-iframe";
  iframe.src = embedUrl;
  iframe.title = title || "Venue Map";
  iframe.loading = "eager";
  iframe.referrerPolicy = "no-referrer-when-downgrade";
  media.appendChild(iframe);
  if (caption) caption.textContent = title || "Venue Map";
  if (count) count.textContent = "";
  if (prev) prev.classList.add("hidden");
  if (next) next.classList.add("hidden");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeLightbox() {
  const modal = document.getElementById("rlo-lightbox");
  const media = document.getElementById("rlo-lb-media");
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  if (media) media.innerHTML = "";
  modalMode = null;
}

function renderGallery(photos) {
  const stage = document.getElementById("rlo-gallery-stage");
  const dotsWrap = document.getElementById("rlo-gallery-dots");
  const captionEl = document.getElementById("rlo-gallery-caption");
  const expandBtn = document.getElementById("rlo-gallery-expand");
  if (!stage || !dotsWrap) return;

  galleryPhotos = Array.isArray(photos) && photos.length ? photos : [...DEFAULT_GALLERY];
  activeGalleryIdx = Math.min(activeGalleryIdx, galleryPhotos.length - 1);
  stage.innerHTML = "";
  dotsWrap.innerHTML = "";

  let pointerDownX = 0;
  let dragMoved = false;

  const slides = galleryPhotos.map((photo, i) => {
    const slide = document.createElement("div");
    slide.className = "rlo-gallery-slide";
    const img = document.createElement("img");
    img.src = normalizeAssetPath(photo.src);
    img.alt = photo.title || `Gallery photo ${i + 1}`;
    img.loading = "lazy";
    slide.appendChild(img);

    slide.addEventListener("pointerdown", (e) => {
      pointerDownX = e.clientX;
      dragMoved = false;
    });
    slide.addEventListener("pointermove", (e) => {
      if (Math.abs(e.clientX - pointerDownX) > 10) dragMoved = true;
    });
    slide.addEventListener("click", () => {
      if (dragMoved) return;
      if (i === activeGalleryIdx) {
        openGalleryLightbox(i);
      } else {
        goTo(i);
      }
    });
    stage.appendChild(slide);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "rlo-gallery-dot";
    dot.setAttribute("aria-label", `View photo ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);

    return { slide, dot };
  });

  function updateCarousel() {
    const n = galleryPhotos.length;
    slides.forEach(({ slide, dot }, i) => {
      slide.className = "rlo-gallery-slide";
      const diff = (i - activeGalleryIdx + n) % n;
      if (diff === 0) slide.classList.add("is-center");
      else if (diff === 1) slide.classList.add("is-right");
      else if (diff === n - 1) slide.classList.add("is-left");
      else if (diff <= n / 2) slide.classList.add("is-hidden-right");
      else slide.classList.add("is-hidden-left");

      dot.classList.toggle("active", i === activeGalleryIdx);
    });
    if (captionEl && galleryPhotos[activeGalleryIdx]) {
      captionEl.textContent = galleryPhotos[activeGalleryIdx].title || "";
    }
  }

  function goTo(idx) {
    activeGalleryIdx = (idx + galleryPhotos.length) % galleryPhotos.length;
    updateCarousel();
  }

  stage.onpointerup = (e) => {
    const dx = e.clientX - pointerDownX;
    if (dragMoved && Math.abs(dx) > 36) {
      goTo(dx > 0 ? activeGalleryIdx - 1 : activeGalleryIdx + 1);
    }
  };

  if (expandBtn) {
    expandBtn.onclick = () => openGalleryLightbox(activeGalleryIdx);
  }

  stage._goTo = goTo;
  updateCarousel();
}

function initLightboxControls() {
  const modal = document.getElementById("rlo-lightbox");
  const closeBtn = document.getElementById("rlo-lb-close");
  const prevBtn = document.getElementById("rlo-lb-prev");
  const nextBtn = document.getElementById("rlo-lb-next");
  const stage = document.getElementById("rlo-gallery-stage");

  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      if (modalMode !== "gallery") return;
      openGalleryLightbox(activeGalleryIdx - 1);
      if (stage && stage._goTo) stage._goTo(activeGalleryIdx);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      if (modalMode !== "gallery") return;
      openGalleryLightbox(activeGalleryIdx + 1);
      if (stage && stage._goTo) stage._goTo(activeGalleryIdx);
    });
  }
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!modal || !modal.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (modalMode === "gallery" && e.key === "ArrowLeft") {
      openGalleryLightbox(activeGalleryIdx - 1);
      if (stage && stage._goTo) stage._goTo(activeGalleryIdx);
    }
    if (modalMode === "gallery" && e.key === "ArrowRight") {
      openGalleryLightbox(activeGalleryIdx + 1);
      if (stage && stage._goTo) stage._goTo(activeGalleryIdx);
    }
  });
}

/* --------------------------------------------------------------------------
   10. Venue Arch Maps & Copy Address
   -------------------------------------------------------------------------- */
function initVenues() {
  const handSvg = `<svg xmlns="${SVG_NS}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>`;

  function loadArchMap(arch) {
    const iframe = arch.querySelector(".rlo-map-iframe");
    if (!iframe || iframe.src) return;
    const src = iframe.getAttribute("data-src");
    if (!src) return;
    iframe.addEventListener("load", () => arch.classList.add("has-map"), { once: true });
    iframe.src = src;
  }

  const mapObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        loadArchMap(entry.target);
        mapObserver.unobserve(entry.target);
      });
    },
    { rootMargin: "200px 0px" }
  );

  document.querySelectorAll("[data-map-arch]").forEach((arch) => {
    mapObserver.observe(arch);

    const toggleBtn = arch.querySelector("[data-map-toggle]");
    const expandBtn = arch.querySelector(".rlo-map-expand-btn");
    const iframe = arch.querySelector(".rlo-map-iframe");
    const card = arch.closest(".rlo-venue-card");
    const title = card ? card.getAttribute("data-venue-title") : "Venue Map";

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        loadArchMap(arch);
        const unlocked = arch.classList.toggle("is-unlocked");
        arch.classList.add("has-map");
        toggleBtn.innerHTML = unlocked
          ? `<span>Lock map to scroll</span>`
          : `${handSvg}<span>Tap to explore the map</span>`;
      });
    }

    if (expandBtn && iframe) {
      expandBtn.addEventListener("click", () => {
        const url = iframe.src || iframe.getAttribute("data-src");
        openMapLightbox(url, title);
      });
    }
  });

  document.querySelectorAll("[data-copy-address]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const addr = btn.getAttribute("data-copy-address");
      try {
        await navigator.clipboard.writeText(addr);
      } catch (_) {
        /* ignore clipboard fallback */
      }
      showToast("Address copied to clipboard");
    });
  });
}

/* --------------------------------------------------------------------------
   11. RSVP Form (Ceremony Checkboxes, Guest Stepper, Server Persistence)
   -------------------------------------------------------------------------- */
function initRSVP() {
  const form = document.getElementById("rlo-rsvp-form");
  const status = document.getElementById("rlo-rsvp-status");
  const guestsBlock = document.getElementById("rlo-guests-block");
  const ceremoniesBlock = document.getElementById("rlo-ceremonies-block");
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
      const dim = attending === "accept" ? "1" : "0.45";
      if (guestsBlock) guestsBlock.style.opacity = dim;
      if (ceremoniesBlock) ceremoniesBlock.style.opacity = dim;
    });
  });

  if (minusBtn) {
    minusBtn.addEventListener("click", () => {
      if (guests > 1) {
        guests--;
        countEl.textContent = String(guests);
      }
    });
  }

  if (plusBtn) {
    plusBtn.addEventListener("click", () => {
      if (guests < 12) {
        guests++;
        countEl.textContent = String(guests);
      }
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("rsvp-name").value.trim();
    const blessings = document.getElementById("rsvp-blessings").value.trim();
    const ceremonies = attending === "accept"
      ? [...form.querySelectorAll('input[name="ceremonies"]:checked')].map((c) => c.value)
      : [];
    if (!name) return;

    try {
      await fetch(`/api/backend/public/invite/${INVITE_SLUG}/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, attending, guests, ceremonies, blessings })
      });
    } catch (_) {
      /* fallback when static */
    }

    status.textContent = attending === "accept"
      ? `Thank you, ${name}! We joyfully look forward to celebrating with ${guests} ${guests === 1 ? "guest" : "guests"}.`
      : `Thank you, ${name}. We will miss you and appreciate your warm blessings.`;
    status.classList.add("show");
    form.reset();
    attending = "accept";
    document.querySelectorAll("[data-attend]").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-attend") === "accept");
    });
    if (guestsBlock) guestsBlock.style.opacity = "1";
    if (ceremoniesBlock) ceremoniesBlock.style.opacity = "1";
    guests = 1;
    countEl.textContent = "1";
    renderCeremonyChips(inviteData.events);
    showToast("RSVP saved!");
  });
}

/* --------------------------------------------------------------------------
   12. Wishes Wall (Relation Selector + Persistent Tap-to-Bless)
   -------------------------------------------------------------------------- */
function createWishElement(wish, blessedSet) {
  const card = document.createElement("article");
  card.className = "rlo-wish-card";
  card.dataset.wishId = wish.id || "";

  const msg = document.createElement("p");
  msg.className = "rlo-wish-msg";
  msg.textContent = `“${wish.message}”`;

  const foot = document.createElement("div");
  foot.className = "rlo-wish-foot";

  const meta = document.createElement("div");
  meta.className = "rlo-wish-meta";

  const author = document.createElement("span");
  author.className = "rlo-wish-author";
  author.textContent = `— ${wish.name}`;
  meta.appendChild(author);

  if (wish.relation) {
    const rel = document.createElement("span");
    rel.className = "rlo-wish-relation";
    rel.textContent = wish.relation;
    meta.appendChild(rel);
  }

  const blessBtn = document.createElement("button");
  blessBtn.type = "button";
  blessBtn.className = "rlo-bless-btn";
  const isBlessed = wish.id && blessedSet.has(wish.id);
  blessBtn.classList.toggle("blessed", Boolean(isBlessed));
  blessBtn.setAttribute("aria-label", `Bless wish by ${wish.name}`);

  const heartSpan = document.createElement("span");
  heartSpan.setAttribute("aria-hidden", "true");
  heartSpan.textContent = "❤️";

  const countSpan = document.createElement("span");
  countSpan.textContent = String(Number(wish.blessings || 0));

  blessBtn.append(heartSpan, countSpan);

  blessBtn.addEventListener("click", async () => {
    if (!wish.id || blessBtn.disabled) return;
    blessBtn.disabled = true;
    let nextCount = Number(countSpan.textContent || 0) + 1;

    try {
      const res = await fetch(`/api/backend/public/invite/${INVITE_SLUG}/wish/${encodeURIComponent(wish.id)}/bless`, {
        method: "POST"
      });
      if (res.ok) {
        const payload = await res.json();
        const serverBlessings = payload.wish?.blessings ?? payload.blessings;
        if (typeof serverBlessings === "number") {
          nextCount = serverBlessings;
        }
      }
    } catch (_) {
      /* static fallback */
    }

    countSpan.textContent = String(nextCount);
    blessBtn.classList.add("blessed");
    const updatedSet = getBlessedSet();
    updatedSet.add(wish.id);
    saveBlessedSet(updatedSet);
    blessBtn.disabled = false;
  });

  foot.append(meta, blessBtn);
  card.append(msg, foot);
  return card;
}

function renderWishes(wishes) {
  const list = document.getElementById("rlo-wishes-list");
  if (!list) return;
  const blessedSet = getBlessedSet();
  const items = Array.isArray(wishes) && wishes.length ? wishes : DEFAULT_WISHES;
  list.innerHTML = "";
  items.forEach((w) => {
    list.appendChild(createWishElement(w, blessedSet));
  });
}

function initWishesForm() {
  const form = document.getElementById("rlo-wish-form");
  const list = document.getElementById("rlo-wishes-list");
  if (!form || !list) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("wish-name");
    const relationSelect = document.getElementById("wish-relation");
    const msgInput = document.getElementById("wish-msg");

    const name = nameInput.value.trim();
    const relation = relationSelect ? relationSelect.value : "";
    const message = msgInput.value.trim();
    if (!name || !message) return;

    let created = {
      id: `local-${Date.now()}`,
      name,
      relation,
      message,
      blessings: 1
    };

    try {
      const res = await fetch(`/api/backend/public/invite/${INVITE_SLUG}/wish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, relation, message })
      });
      if (res.ok) {
        const payload = await res.json();
        if (payload.wish) created = payload.wish;
      }
    } catch (_) {
      /* fallback */
    }

    list.prepend(createWishElement(created, getBlessedSet()));
    form.reset();
    showToast("Your wish has been added to the wall");
  });
}

/* --------------------------------------------------------------------------
   13. Hydrate Invite Data & Wire Sidebar / Footer Actions
   -------------------------------------------------------------------------- */
function hydrateInviteUI() {
  const coupleShort = `${inviteData.groomFirst} & ${inviteData.brideFirst}`;

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && value) el.textContent = value;
  };

  setText("curtain-couple-names", `${inviteData.groomFirst.toUpperCase()} & ${inviteData.brideFirst.toUpperCase()}`);
  setText("curtain-mono-l", (inviteData.monogram || "RP")[0] || "R");
  setText("curtain-mono-r", (inviteData.monogram || "RP")[1] || "P");

  setText("rlo-hero-groom", inviteData.groomFirst);
  setText("rlo-hero-bride", inviteData.brideFirst);

  setText("arch-groom-parents", inviteData.groomParents);
  setText("arch-groom-first", inviteData.groomFirst);
  setText("arch-bride-first", inviteData.brideFirst);
  setText("arch-bride-parents", inviteData.brideParents);

  setText("couple-groom-name", inviteData.groomName);
  setText("couple-bride-name", inviteData.brideName);
  setText("couple-quote-kicker", settingsData.coupleQuote || "With the blessings of our elders");

  setText("rlo-wedding-date-display", inviteData.weddingDateDisplay);
  setText("scratch-date-text", inviteData.weddingDateShort);
  setText("scratch-time-text", inviteData.weddingTime);

  setText("rsvp-groom-upper", inviteData.groomFirst.toUpperCase());
  setText("rsvp-bride-upper", inviteData.brideFirst.toUpperCase());

  setText("side-monogram", inviteData.monogram || "RP");
  setText("side-names", coupleShort);
  setText("side-quote", settingsData.coupleQuote);
  setText("side-venue", inviteData.primaryVenue);
  if (dateRevealed) {
    setText("side-date-status", `${inviteData.weddingDateShort} · ${inviteData.weddingTime}`);
  }

  setText("rlo-hashtag-btn", settingsData.hashtag);
  setText("rlo-footer-signature", `Crafted for ${coupleShort}`);
}

function downloadIcsFile() {
  const startDt = new Date(inviteData.weddingIso || "2027-01-31T19:00:00+05:30");
  const endDt = new Date(startDt.getTime() + 4 * 3600000);
  const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const title = `${inviteData.groomFirst} & ${inviteData.brideFirst} Wedding`;
  const location = inviteData.primaryVenue || "Shubh Vivah Banquet Hall, Gurugram";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Royal Lotus//Wedding Invitation//EN",
    "BEGIN:VEVENT",
    `UID:${INVITE_SLUG}@royallotus`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(startDt)}`,
    `DTEND:${fmt(endDt)}`,
    `SUMMARY:${title}`,
    `LOCATION:${location}`,
    `DESCRIPTION:${settingsData.coupleQuote || title}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "royal-lotus-wedding.ics";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("Calendar event downloaded");
}

function initSidebarAndHashtagActions() {
  const waBtn = document.getElementById("side-wa-share");
  const copyBtn = document.getElementById("side-copy-link");
  const calBtn = document.getElementById("side-add-cal");
  const hashBtn = document.getElementById("rlo-hashtag-btn");

  if (waBtn) {
    waBtn.addEventListener("click", () => {
      const shareUrl = `${window.location.origin}/`;
      const text = `You're invited to the wedding celebration of ${inviteData.groomFirst} & ${inviteData.brideFirst}! View the Royal Lotus invitation: ${shareUrl}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const shareUrl = `${window.location.origin}/`;
      try {
        await navigator.clipboard.writeText(shareUrl);
      } catch (_) {
        /* ignore fallback */
      }
      const prevLabel = copyBtn.textContent;
      copyBtn.textContent = "Link Copied ✓";
      showToast("Invite link copied to clipboard");
      window.setTimeout(() => {
        copyBtn.textContent = prevLabel;
      }, 2200);
    });
  }

  if (calBtn) {
    calBtn.addEventListener("click", downloadIcsFile);
  }

  if (hashBtn) {
    hashBtn.addEventListener("click", async () => {
      const tag = settingsData.hashtag || "#RahulWedsPriya";
      try {
        await navigator.clipboard.writeText(tag);
      } catch (_) {
        /* fallback */
      }
      showToast(`Copied ${tag} to clipboard`);
    });
  }
}

async function loadInviteData() {
  let wishesToRender = DEFAULT_WISHES;
  try {
    const res = await fetch(`/api/backend/public/invite/${INVITE_SLUG}?visit=1`);
    if (res.ok) {
      const payload = await res.json();
      if (payload.invite) {
        inviteData = {
          ...inviteData,
          ...payload.invite,
          story: Array.isArray(payload.invite.story) && payload.invite.story.length
            ? payload.invite.story
            : DEFAULT_STORY,
          events: Array.isArray(payload.invite.events) && payload.invite.events.length
            ? payload.invite.events
            : DEFAULT_EVENTS,
          gallery: Array.isArray(payload.invite.gallery) && payload.invite.gallery.length
            ? payload.invite.gallery
            : DEFAULT_GALLERY
        };
      }
      if (payload.settings) {
        settingsData = { ...settingsData, ...payload.settings };
        if (isValidPalette(payload.settings.defaultPalette)) {
          currentPalette = applyPalette(payload.settings.defaultPalette);
        }
      }
      if (Array.isArray(payload.wishes)) {
        wishesToRender = payload.wishes;
      }
    }
  } catch (_) {
    /* keep defaults in static mode */
  }

  hydrateInviteUI();
  renderThemeOptions();
  renderStoryTimeline(inviteData.story);
  renderEventsScrolls(inviteData.events);
  renderCeremonyChips(inviteData.events);
  renderGallery(inviteData.gallery);
  renderWishes(wishesToRender);
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", async () => {
  detectEmbedMode();
  currentPalette = applyPalette("royal-lotus");
  buildOrnateDividers();
  buildCornerFiligrees();

  initThemeSwitcher();
  initSoundControls();
  initCurtain();
  initPetals();
  initScrollProgressAndSpy();
  initCountdown();
  initScratchCard();
  initLightboxControls();
  initVenues();
  initRSVP();
  initWishesForm();
  initSidebarAndHashtagActions();

  await loadInviteData();
  observeScrollElements();
});
