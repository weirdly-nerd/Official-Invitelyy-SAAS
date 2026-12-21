/* ==========================================================================
   The Royal Gateway — Interactive Animations & Functionality
   ========================================================================== */

(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  /* ------------------------------------------------------------------------
     1. Peacock Gateway Opening Sequence (Waits for User Click / Tap)
     ------------------------------------------------------------------------ */
  function initGateOpening() {
    const overlay = document.getElementById("rgw-gate-overlay");
    const latkanBtn = document.getElementById("rgw-music-btn");
    if (!overlay) return;

    let started = false;
    function openGate() {
      if (started) return;
      started = true;
      overlay.classList.add("is-opening");
      setTimeout(() => overlay.classList.add("is-fading"), 1300);
      setTimeout(() => {
        overlay.classList.add("is-done");
        document.body.classList.remove("rgw-locked");
        if (latkanBtn) latkanBtn.classList.add("visible");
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

  /* ------------------------------------------------------------------------
     2. Floating Rose Petals
     ------------------------------------------------------------------------ */
  function initPetals() {
    const layer = document.getElementById("rgw-petals");
    if (!layer) return;

    const count = window.innerWidth < 640 ? 12 : 18;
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
              <stop offset="0%" stop-color="#ff7f98"/>
              <stop offset="50%" stop-color="#e0244f"/>
              <stop offset="100%" stop-color="#8e0d2c"/>
            </radialGradient>
          </defs>
          <path d="M12 2 C 19 5 22 12 18 18 C 15 22 9 22 6 18 C 2 12 5 5 12 2 Z" fill="url(#${gradId})"/>
          <path d="M12 4 C 10 9 10 14 12 20" stroke="#ffd0da" stroke-width="0.8" fill="none" opacity="0.5"/>
        </svg>`;
      layer.appendChild(wrap);
    }
  }

  /* ------------------------------------------------------------------------
     3. Populate Date Jharokha Mirrors & Ornate Countdown / Portrait / Gallery SVGs
     ------------------------------------------------------------------------ */
  function buildDateMirrors() {
    const host = document.getElementById("rgw-date-mirrors");
    if (!host) return;
    let html = "";
    for (let x = 18, idx = 0; x <= 298.5; x += 8.5, idx++) {
      const d = ((idx * 0.23) % 2.4).toFixed(2);
      html += `<path d="M${x} 135.6 L${x + 1.8} 138 L${x} 140.4 L${x - 1.8} 138 Z" fill="url(#rgw-mirror-date)" stroke="#fff" stroke-width="0.25" class="rgw-mirror-glint" style="animation-delay:${d}s"/>`;
    }
    for (let y = 62, idx = 0; y <= 118; y += 8, idx++) {
      const d1 = ((idx * 0.23 + 0.6) % 2.4).toFixed(2);
      const d2 = ((idx * 0.23 + 0.85) % 2.4).toFixed(2);
      html += `<path d="M12 ${y - 2.4} L13.8 ${y} L12 ${y + 2.4} L10.2 ${y} Z" fill="url(#rgw-mirror-date)" stroke="#fff" stroke-width="0.25" class="rgw-mirror-glint" style="animation-delay:${d1}s"/>`;
      html += `<path d="M308 ${y - 2.4} L309.8 ${y} L308 ${y + 2.4} L306.2 ${y} Z" fill="url(#rgw-mirror-date)" stroke="#fff" stroke-width="0.25" class="rgw-mirror-glint" style="animation-delay:${d2}s"/>`;
    }
    host.innerHTML = html;
  }

  function buildCountdownFrames() {
    const archPath = "M15 116 L15 56 A5.9752 5.9752 0 0 1 17.296 46.64 A5.6941 5.6941 0 0 1 23.288 39.68 A6.1220 6.1220 0 0 1 31.632 34.4 A6.3870 6.3870 0 0 1 40.984 30.08 A6.1356 6.1356 0 0 1 50 26 A6.1356 6.1356 0 0 1 59.016 30.08 A6.3870 6.3870 0 0 1 68.368 34.4 A6.1220 6.1220 0 0 1 76.712 39.68 A5.6941 5.6941 0 0 1 82.704 46.64 A5.9752 5.9752 0 0 1 85 56 L85 116";
    document.querySelectorAll("[data-count-frame]").forEach((card, i) => {
      const id = card.getAttribute("data-count-frame");
      const label = card.getAttribute("data-label");
      const topC = card.getAttribute("data-top");
      const botC = card.getAttribute("data-bottom");
      const rimC = card.getAttribute("data-rim");
      const petC = card.getAttribute("data-petal");

      let mirrors = "";
      for (let y = 62, j = 0; y <= 107; y += 9, j++) {
        const d1 = (((j + i) * 0.23) % 2.4).toFixed(2);
        const d2 = (((j + i + 1) * 0.23) % 2.4).toFixed(2);
        mirrors += `<path d="M7.5 ${y - 2} L9 ${y} L7.5 ${y + 2} L6 ${y} Z" fill="url(#rgw-m-${id})" stroke="#fff" stroke-width="0.25" class="rgw-mirror-glint" style="animation-delay:${d1}s"/>`;
        mirrors += `<path d="M92.5 ${y - 2} L94 ${y} L92.5 ${y + 2} L91 ${y} Z" fill="url(#rgw-m-${id})" stroke="#fff" stroke-width="0.25" class="rgw-mirror-glint" style="animation-delay:${d2}s"/>`;
      }

      const svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("viewBox", "0 0 100 150");
      svg.style.filter = "drop-shadow(rgba(60, 20, 0, 0.35) 0px 8px 10px)";
      svg.innerHTML = `
        <defs>
          <linearGradient id="rgw-p-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0.373" stop-color="${topC}"/><stop offset="0.373" stop-color="${botC}"/></linearGradient>
          <linearGradient id="rgw-m-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff"/><stop offset="45%" stop-color="#c9d3dc"/><stop offset="55%" stop-color="#8796a3"/><stop offset="100%" stop-color="#eef3f7"/></linearGradient>
          <linearGradient id="rgw-l-${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="${petC}"/><stop offset="75%" stop-color="${petC}"/><stop offset="100%" stop-color="#fff3f6"/></linearGradient>
        </defs>
        <path d="M0 147 V34 Q0 4 50 2 Q100 4 100 34 V147 Q100 150 97 150 H3 Q0 150 0 147 Z ${archPath} Z" fill-rule="evenodd" fill="url(#rgw-p-${id})"/>
        <path d="M4 145 V35 Q4 8 50 6 Q96 8 96 35 V145 Z" fill="none" stroke="#fff" stroke-width="0.9"/>
        <path d="${archPath} Z" fill="none" stroke="${rimC}" stroke-width="3.6"/>
        <path d="${archPath} Z" fill="none" stroke="#fff" stroke-width="0.7"/>
        <g transform="translate(50 71) scale(1.1 1.075) translate(-50 -71)">
          <path d="${archPath}" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="0 3" class="rgw-pearl-run"/>
        </g>
        ${mirrors}
        <line x1="10" y1="123" x2="90" y2="123" stroke="#fff" stroke-width="0.6"/>
        <text x="50" y="137" text-anchor="middle" fill="#fff" style="font-family:var(--font-decorative);font-size:10.5px;letter-spacing:0.12em;text-transform:uppercase">${label}</text>
        <circle cx="11" cy="134" r="2.2" fill="#fff"/><circle cx="11" cy="134" r="1" fill="${petC}"/>
        <circle cx="89" cy="134" r="2.2" fill="#fff"/><circle cx="89" cy="134" r="1" fill="${petC}"/>
        <g transform="translate(50 22) scale(1.05)">
          <path d="M-7 1 Q 0 -3 7 1 Q 0 3.5 -7 1 Z" fill="#2e8b3a"/>
          <path d="M0 0 C -3.2 -3.5 -2.4 -8.6 0 -11.5 C 2.4 -8.6 3.2 -3.5 0 0 Z" transform="rotate(-62) scale(0.78)" fill="url(#rgw-l-${id})" stroke="#fff" stroke-width="0.35"/>
          <path d="M0 0 C -3.2 -3.5 -2.4 -8.6 0 -11.5 C 2.4 -8.6 3.2 -3.5 0 0 Z" transform="rotate(62) scale(0.78)" fill="url(#rgw-l-${id})" stroke="#fff" stroke-width="0.35"/>
          <path d="M0 0 C -3.2 -3.5 -2.4 -8.6 0 -11.5 C 2.4 -8.6 3.2 -3.5 0 0 Z" transform="rotate(-32) scale(0.92)" fill="url(#rgw-l-${id})" stroke="#fff" stroke-width="0.35"/>
          <path d="M0 0 C -3.2 -3.5 -2.4 -8.6 0 -11.5 C 2.4 -8.6 3.2 -3.5 0 0 Z" transform="rotate(32) scale(0.92)" fill="url(#rgw-l-${id})" stroke="#fff" stroke-width="0.35"/>
          <path d="M0 0 C -3.2 -3.5 -2.4 -8.6 0 -11.5 C 2.4 -8.6 3.2 -3.5 0 0 Z" fill="url(#rgw-l-${id})" stroke="#fff" stroke-width="0.35"/>
          <circle cy="-1.2" r="1.1" fill="#ffd34d"/>
        </g>`;
      card.appendChild(svg);
    });
  }

  function buildJharokhaFrames() {
    const archPath = "M17 118 L17 47 A5.8829 5.8829 0 0 1 18.4028 37.6157 A4.7761 4.7761 0 0 1 22.2222 30.9259 A4.5982 4.5982 0 0 1 27.875 26.125 A4.8609 4.8609 0 0 1 34.7778 22.4074 A5.1549 5.1549 0 0 1 42.3472 18.9676 A5.3445 5.3445 0 0 1 50 15 A5.3445 5.3445 0 0 1 57.6528 18.9676 A5.1549 5.1549 0 0 1 65.2222 22.4074 A4.8609 4.8609 0 0 1 72.125 26.125 A4.5982 4.5982 0 0 1 77.7778 30.9259 A4.7761 4.7761 0 0 1 81.5972 37.6157 A5.8829 5.8829 0 0 1 83 47 L83 118";

    document.querySelectorAll("[data-jharokha-frame]").forEach((box, idx) => {
      const uid = `jf-${idx}`;
      const topC = box.getAttribute("data-top");
      const botC = box.getAttribute("data-bottom");
      const rimC = box.getAttribute("data-rim") || "#c98a00";
      const petC = box.getAttribute("data-petal") || "#e8336d";

      let mirrors = "";
      for (let x = 10, j = 0; x <= 90; x += 6.15, j++) {
        const d = (((j + idx) * 0.23) % 2.4).toFixed(2);
        mirrors += `<path d="M${x} 120.5 L${x + 1.5} 122.5 L${x} 124.5 L${x - 1.5} 122.5 Z" fill="url(#rgw-jm-${uid})" stroke="#fff" stroke-width="0.25" class="rgw-mirror-glint" style="animation-delay:${d}s"/>`;
      }
      for (let y = 51, j = 0; y <= 113; y += 6.2, j++) {
        const d1 = (((j + idx) * 0.23 + 0.4) % 2.4).toFixed(2);
        const d2 = (((j + idx) * 0.23 + 0.8) % 2.4).toFixed(2);
        mirrors += `<path d="M8.8 ${y - 2} L10.3 ${y} L8.8 ${y + 2} L7.3 ${y} Z" fill="url(#rgw-jm-${uid})" stroke="#fff" stroke-width="0.25" class="rgw-mirror-glint" style="animation-delay:${d1}s"/>`;
        mirrors += `<path d="M91.2 ${y - 2} L92.7 ${y} L91.2 ${y + 2} L89.7 ${y} Z" fill="url(#rgw-jm-${uid})" stroke="#fff" stroke-width="0.25" class="rgw-mirror-glint" style="animation-delay:${d2}s"/>`;
      }

      const lotus = `
        <path d="M-7 1 Q 0 -3 7 1 Q 0 3.5 -7 1 Z" fill="#2e8b3a"/>
        <path d="M0 0 C -3.2 -3.5 -2.4 -8.6 0 -11.5 C 2.4 -8.6 3.2 -3.5 0 0 Z" transform="rotate(-62) scale(0.78)" fill="url(#rgw-jl-${uid})" stroke="#fff" stroke-width="0.35"/>
        <path d="M0 0 C -3.2 -3.5 -2.4 -8.6 0 -11.5 C 2.4 -8.6 3.2 -3.5 0 0 Z" transform="rotate(62) scale(0.78)" fill="url(#rgw-jl-${uid})" stroke="#fff" stroke-width="0.35"/>
        <path d="M0 0 C -3.2 -3.5 -2.4 -8.6 0 -11.5 C 2.4 -8.6 3.2 -3.5 0 0 Z" transform="rotate(-32) scale(0.92)" fill="url(#rgw-jl-${uid})" stroke="#fff" stroke-width="0.35"/>
        <path d="M0 0 C -3.2 -3.5 -2.4 -8.6 0 -11.5 C 2.4 -8.6 3.2 -3.5 0 0 Z" transform="rotate(32) scale(0.92)" fill="url(#rgw-jl-${uid})" stroke="#fff" stroke-width="0.35"/>
        <path d="M0 0 C -3.2 -3.5 -2.4 -8.6 0 -11.5 C 2.4 -8.6 3.2 -3.5 0 0 Z" fill="url(#rgw-jl-${uid})" stroke="#fff" stroke-width="0.35"/>
        <circle cy="-1.2" r="1.1" fill="#ffd34d"/>`;

      const svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("viewBox", "0 0 100 129.5");
      svg.setAttribute("class", "rgw-jharokha-svg");
      svg.style.filter = "drop-shadow(rgba(60, 20, 0, 0.35) 0px 10px 14px)";
      svg.innerHTML = `
        <defs>
          <linearGradient id="rgw-jp-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0.363" stop-color="${topC}"/><stop offset="0.363" stop-color="${botC}"/></linearGradient>
          <linearGradient id="rgw-jm-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff"/><stop offset="45%" stop-color="#c9d3dc"/><stop offset="55%" stop-color="#8796a3"/><stop offset="100%" stop-color="#eef3f7"/></linearGradient>
          <linearGradient id="rgw-jl-${uid}" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="${petC}"/><stop offset="75%" stop-color="${petC}"/><stop offset="100%" stop-color="#fff3f6"/></linearGradient>
        </defs>
        <path d="M1 0 H99 Q100 0 100 1 V128.5 Q100 129.5 99 129.5 H1 Q0 129.5 0 128.5 V1 Q0 0 1 0 Z ${archPath} Z" fill-rule="evenodd" fill="url(#rgw-jp-${uid})"/>
        <rect x="4" y="4" width="92" height="121.5" rx="1" fill="none" stroke="#fff" stroke-width="0.7"/>
        <line x1="4" y1="47" x2="14" y2="47" stroke="#fff" stroke-width="0.6"/>
        <line x1="86" y1="47" x2="96" y2="47" stroke="#fff" stroke-width="0.6"/>
        <path d="${archPath} Z" fill="none" stroke="${rimC}" stroke-width="3.4"/>
        <path d="${archPath} Z" fill="none" stroke="#fff" stroke-width="0.6"/>
        <g transform="translate(50 66.5) scale(1.085 1.06) translate(-50 -66.5)">
          <path d="${archPath}" fill="none" stroke="#fff" stroke-width="1.25" stroke-linecap="round" stroke-dasharray="0 2.4" class="rgw-pearl-run"/>
        </g>
        <path d="M18 9.5 Q 28 4 38 8.5 Q 42 10.5 44 7" fill="none" stroke="#fff" stroke-width="0.8" stroke-linecap="round" stroke-dasharray="0 1.8"/>
        <path d="M82 9.5 Q 72 4 62 8.5 Q 58 10.5 56 7" fill="none" stroke="#fff" stroke-width="0.8" stroke-linecap="round" stroke-dasharray="0 1.8"/>
        <circle cx="50" cy="7.5" r="1.5" fill="#fff"/><circle cx="50" cy="7.5" r="0.7" fill="${petC}"/>
        ${mirrors}
        <g transform="translate(11 17) scale(1)">${lotus}</g>
        <g transform="translate(89 17) scale(1)">${lotus}</g>`;
      box.appendChild(svg);
    });
  }

  function buildCompasses() {
    document.querySelectorAll("[data-compass]").forEach((host) => {
      host.innerHTML = `
        <svg viewBox="-50 -50 100 100" class="rgw-compass-svg" aria-hidden="true" xmlns="${SVG_NS}">
          <circle r="46" fill="rgba(40, 4, 12, 0.55)" stroke="#f6d27a" stroke-width="2"/>
          <circle r="40" fill="none" stroke="#f6d27a" stroke-width="0.8" stroke-dasharray="1 4"/>
          <path d="M0 -38 L6 0 L0 6 L-6 0 Z" transform="rotate(0)" fill="#e3354f" stroke="#6b3d07" stroke-width="0.6"/>
          <path d="M0 -38 L6 0 L0 6 L-6 0 Z" transform="rotate(90)" fill="#f6d27a" stroke="#6b3d07" stroke-width="0.6"/>
          <path d="M0 -38 L6 0 L0 6 L-6 0 Z" transform="rotate(180)" fill="#f6d27a" stroke="#6b3d07" stroke-width="0.6"/>
          <path d="M0 -38 L6 0 L0 6 L-6 0 Z" transform="rotate(270)" fill="#f6d27a" stroke="#6b3d07" stroke-width="0.6"/>
          <path d="M0 -24 L3.5 0 L-3.5 0 Z" transform="rotate(45)" fill="#b98321"/>
          <path d="M0 -24 L3.5 0 L-3.5 0 Z" transform="rotate(135)" fill="#b98321"/>
          <path d="M0 -24 L3.5 0 L-3.5 0 Z" transform="rotate(225)" fill="#b98321"/>
          <path d="M0 -24 L3.5 0 L-3.5 0 Z" transform="rotate(315)" fill="#b98321"/>
          <circle r="4" fill="#fff1b8" stroke="#6b3d07" stroke-width="0.6"/>
          <text y="-41" text-anchor="middle" font-size="9" fill="#fff1b8" font-family="serif">N</text>
        </svg>`;
    });
  }

  /* ------------------------------------------------------------------------
     4. Live Countdown Timer (Target: 31 Jan 2027, 7:00 PM IST)
     ------------------------------------------------------------------------ */
  function initCountdown() {
    const target = new Date("2027-01-31T19:00:00+05:30").getTime();
    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-minutes");
    const sEl = document.getElementById("cd-seconds");
    if (!dEl) return;

    function pad(n) { return String(n).padStart(2, "0"); }

    function tick() {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      dEl.textContent = pad(days);
      hEl.textContent = pad(hours);
      mEl.textContent = pad(mins);
      sEl.textContent = pad(secs);
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------------
     5. Interactive Save The Date Scratch Card
     ------------------------------------------------------------------------ */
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

      // Subtle foil shimmer speckles
      ctx.fillStyle = "rgba(255, 250, 230, 0.25)";
      for (let i = 0; i < 90; i++) {
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }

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
      if (transparent / total > 0.42) {
        cleared = true;
        canvas.classList.add("cleared");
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
    canvas.addEventListener("pointercancel", () => { isDrawing = false; });
  }

  /* ------------------------------------------------------------------------
     6. Scroll-Triggered Reveals, Jali Shutters & Velvet Scrolls
     ------------------------------------------------------------------------ */
  function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (el.classList.contains("rgw-reveal")) {
          el.classList.add("is-visible");
        }
        if (el.hasAttribute("data-shutter")) {
          setTimeout(() => el.classList.add("is-shutter-open"), 220);
        }
        if (el.hasAttribute("data-scroll")) {
          setTimeout(() => el.classList.add("is-unrolled"), 180);
        }
        observer.unobserve(el);
      });
    }, { threshold: 0.22, rootMargin: "0px 0px -40px 0px" });

    document.querySelectorAll(".rgw-reveal, [data-shutter], [data-scroll]").forEach((el) => {
      observer.observe(el);
    });

    // Allow interactive tap/click toggling on jharokha shutters & velvet scrolls
    document.querySelectorAll("[data-shutter]").forEach((el) => {
      el.addEventListener("click", () => el.classList.toggle("is-shutter-open"));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          el.classList.toggle("is-shutter-open");
        }
      });
    });

    document.querySelectorAll("[data-scroll]").forEach((el) => {
      el.addEventListener("click", () => el.classList.toggle("is-unrolled"));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          el.classList.toggle("is-unrolled");
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Royal Gallery 3D Carousel (using exact gilded svg-42 frame geometry)
     ------------------------------------------------------------------------ */
  function initGallery() {
    const stage = document.getElementById("rgw-gallery-stage");
    const thumbsHost = document.getElementById("rgw-gallery-thumbs");
    const captionEl = document.getElementById("rgw-gallery-caption");
    const counterEl = document.getElementById("rgw-gallery-counter");
    const prevBtn = document.getElementById("rgw-gallery-prev");
    const nextBtn = document.getElementById("rgw-gallery-next");
    if (!stage || !thumbsHost) return;

    const photos = [
      { src: "./assets/couple.jpg", title: "The Royal Couple" },
      { src: "./assets/courtyard.jpg", title: "Palace Courtyard" },
      { src: "./assets/mandap.jpg", title: "The Wedding Mandap" },
      { src: "./assets/haldi.jpg", title: "Haldi Celebrations" },
      { src: "./assets/jharokha.jpg", title: "Jharokha Terrace" },
      { src: "./assets/gate.jpg", title: "The Grand Entrance" },
      { src: "./assets/lake.jpg", title: "Lakeside Sunset" }
    ];

    const archInner = "M13 126 L13 56 A5.5747 5.5747 0 0 1 14.2099 47.0904 A4.5440 4.5440 0 0 1 17.5364 40.5598 A4.2541 4.2541 0 0 1 22.5248 35.8484 A4.3971 4.3971 0 0 1 28.7201 32.3965 A4.6331 4.6331 0 0 1 35.6676 29.6443 A4.7749 4.7749 0 0 1 42.9125 27.0321 A4.7795 4.7795 0 0 1 50 24 A4.7795 4.7795 0 0 1 57.0875 27.0321 A4.7749 4.7749 0 0 1 64.3324 29.6443 A4.6331 4.6331 0 0 1 71.2799 32.3965 A4.3971 4.3971 0 0 1 77.4752 35.8484 A4.2541 4.2541 0 0 1 82.4636 40.5598 A4.5440 4.5440 0 0 1 85.7901 47.0904 A5.5747 5.5747 0 0 1 87 56 L87 126";

    let active = 0;

    function makeGildedFrameSvg(idx) {
      const uid = `gf-${idx}`;
      const gemsTop = [
        [21.12, "#d4123a", "#6d0418", "#ff8fa3"],
        [34.8, "#14935a", "#05472a", "#9ff0c2"],
        [50, "#d4123a", "#6d0418", "#ff8fa3", 3.3, 2.4],
        [65.2, "#14935a", "#05472a", "#9ff0c2"],
        [78.88, "#d4123a", "#6d0418", "#ff8fa3"]
      ].map(([cx, fill, stroke, hi, r1 = 2.6, r2 = 1.7]) =>
        `<circle cx="${cx}" cy="17" r="${r1}" fill="#8a5a12"/><circle cx="${cx}" cy="17" r="${r2}" fill="${fill}" stroke="${stroke}" stroke-width="0.4"/><circle cx="${cx - 0.6}" cy="16.4" r="0.6" fill="${hi}" opacity="0.9"/>`
      ).join("");

      const drops = [8, 50, 92].map((x) =>
        `<line x1="${x}" y1="141" x2="${x}" y2="145" stroke="#d4a23a" stroke-width="0.5"/><circle cx="${x}" cy="145.6" r="0.9" fill="#fffaf0"/><path d="M${x} 146.4 l1.6 2.6 l-1.6 2.6 l-1.6 -2.6 z" fill="#d4123a" stroke="#8a5a12" stroke-width="0.3"/>`
      ).join("");

      return `
        <svg aria-hidden="true" viewBox="-2 -6 104 154" class="rgw-gallery-frame-svg" style="overflow:visible;filter:drop-shadow(rgba(60,25,0,0.45) 0 14px 18px)" xmlns="${SVG_NS}">
          <defs>
            <linearGradient id="rgw-gg-${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fff1b8"/><stop offset="22%" stop-color="#e3b44c"/><stop offset="45%" stop-color="#9c6a17"/>
              <stop offset="62%" stop-color="#f2cf6e"/><stop offset="80%" stop-color="#b98321"/><stop offset="100%" stop-color="#6e4a0e"/>
            </linearGradient>
            <linearGradient id="rgw-gr-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7a0f22"/><stop offset="100%" stop-color="#3d0610"/></linearGradient>
          </defs>
          <path d="M28 12 Q28 -2 50 -3 Q72 -2 72 12 Z" fill="url(#rgw-gg-${uid})" stroke="#6e4a0e" stroke-width="0.6"/>
          <ellipse cx="50" cy="-5" rx="3.2" ry="2.6" fill="url(#rgw-gg-${uid})" stroke="#6e4a0e" stroke-width="0.4"/>
          <path d="M50 -11 L51.4 -7.5 L48.6 -7.5 Z" fill="url(#rgw-gg-${uid})"/>
          <path d="M3 14 Q3 10 7 10 H93 Q97 10 97 14 V138 Q97 141 94 141 H6 Q3 141 3 138 Z ${archInner} Z" fill-rule="evenodd" fill="url(#rgw-gg-${uid})" stroke="#6e4a0e" stroke-width="0.6"/>
          <rect x="6.5" y="13.5" width="87" height="125" rx="1.5" fill="none" stroke="#fff3c4" stroke-width="0.5" opacity="0.8"/>
          <path d="${archInner} Z" fill="none" stroke="url(#rgw-gr-${uid})" stroke-width="4.2"/>
          <path d="${archInner} Z" fill="none" stroke="#f6d27a" stroke-width="0.8"/>
          <g transform="translate(50 75) scale(1.085 1.055) translate(-50 -75)">
            <path d="${archInner}" fill="none" stroke="#fffaf0" stroke-width="1.35" stroke-linecap="round" stroke-dasharray="0 2.3" class="rgw-pearl-run"/>
          </g>
          ${gemsTop}
          <circle cx="50" cy="4" r="3.5" fill="#8a5a12"/><circle cx="50" cy="4" r="2.6" fill="#d4123a" stroke="#6d0418" stroke-width="0.4"/>
          ${drops}
        </svg>`;
    }

    const cards = photos.map((p, i) => {
      const card = document.createElement("div");
      card.className = "rgw-gallery-card";
      card.innerHTML = `<div class="rgw-gallery-photo-wrap"><img src="${p.src}" alt="${p.title}" loading="lazy"/></div>${makeGildedFrameSvg(i)}`;
      card.addEventListener("click", () => {
        if (i !== active) goTo(i);
      });
      stage.appendChild(card);

      const thumb = document.createElement("button");
      thumb.type = "button";
      thumb.className = "rgw-thumb-btn";
      thumb.setAttribute("aria-label", `View ${p.title}`);
      thumb.innerHTML = `<img src="${p.src}" alt="" />`;
      thumb.addEventListener("click", () => goTo(i));
      thumbsHost.appendChild(thumb);

      return { card, thumb };
    });

    function render() {
      const n = photos.length;
      cards.forEach(({ card, thumb }, i) => {
        card.className = "rgw-gallery-card";
        const diff = (i - active + n) % n;
        if (diff === 0) card.classList.add("pos-center");
        else if (diff === 1) card.classList.add("pos-right");
        else if (diff === n - 1) card.classList.add("pos-left");
        else if (diff <= n / 2) card.classList.add("pos-hidden-right");
        else card.classList.add("pos-hidden-left");

        thumb.classList.toggle("active", i === active);
      });

      captionEl.textContent = photos[active].title;
      counterEl.textContent = `${String(active + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
    }

    function goTo(idx) {
      active = (idx + photos.length) % photos.length;
      render();
    }

    prevBtn.addEventListener("click", () => goTo(active - 1));
    nextBtn.addEventListener("click", () => goTo(active + 1));

    // Touch swipe support
    let touchX = 0;
    stage.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) goTo(dx > 0 ? active - 1 : active + 1);
    }, { passive: true });

    render();
  }

  /* ------------------------------------------------------------------------
     8. RSVP Form & Guest Counter
     ------------------------------------------------------------------------ */
  function initRSVP() {
    const form = document.getElementById("rgw-rsvp-form");
    const status = document.getElementById("rgw-rsvp-status");
    const guestsRow = document.getElementById("rgw-guests-row");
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
        guestsRow.style.opacity = attending === "accept" ? "1" : "0.45";
      });
    });

    minusBtn.addEventListener("click", () => {
      if (guests > 1) { guests--; countEl.textContent = guests; }
    });
    plusBtn.addEventListener("click", () => {
      if (guests < 10) { guests++; countEl.textContent = guests; }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("rsvp-name").value.trim() || "Dear Guest";
      status.textContent = attending === "accept"
        ? `Thank you, ${name}! We joyfully look forward to celebrating with ${guests} ${guests === 1 ? "guest" : "guests"}.`
        : `Thank you, ${name}. We will miss you and appreciate your warm blessings.`;
      status.classList.add("show");
      form.reset();
      guests = 1;
      countEl.textContent = "1";
    });
  }

  /* ------------------------------------------------------------------------
     9. Wishes Wall & Hashtag Copy
     ------------------------------------------------------------------------ */
  function initWishesAndHashtag() {
    const form = document.getElementById("rgw-wish-form");
    const grid = document.getElementById("rgw-wishes-grid");
    if (form && grid) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("wish-name").value.trim();
        const msg = document.getElementById("wish-msg").value.trim();
        if (!name || !msg) return;

        const item = document.createElement("div");
        item.className = "rgw-wish-item";
        const p1 = document.createElement("p");
        p1.className = "rgw-wish-text";
        p1.textContent = `"${msg}"`;
        const p2 = document.createElement("p");
        p2.className = "rgw-wish-author";
        p2.textContent = `— ${name}`;
        item.append(p1, p2);
        grid.prepend(item);
        form.reset();
      });
    }

    const hashBtn = document.getElementById("rgw-hashtag-btn");
    const toast = document.getElementById("rgw-copy-toast");
    if (hashBtn && toast) {
      hashBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText("#RahulWedsPriya");
        } catch (_) { /* clipboard fallback ignored */ }
        toast.textContent = "Copied #RahulWedsPriya to clipboard";
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2200);
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. Subtle Web Audio Ambient Drone Toggle (Left Hanging Latkan)
     ------------------------------------------------------------------------ */
  function initMusicToggle() {
    const btn = document.getElementById("rgw-music-btn");
    if (!btn) return;
    let audioCtx = null;
    let gainNode = null;
    let playing = false;

    btn.addEventListener("click", () => {
      if (!audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        audioCtx = new AudioCtx();
        gainNode = audioCtx.createGain();
        gainNode.gain.value = 0;
        gainNode.connect(audioCtx.destination);

        // Soft warm tanpura-style harmonic drone (Sa - Pa - Sa)
        [146.83, 220.0, 293.66].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const filter = audioCtx.createBiquadFilter();
          osc.type = idx === 1 ? "triangle" : "sine";
          osc.frequency.value = freq;
          filter.type = "lowpass";
          filter.frequency.value = 520;
          osc.connect(filter);
          filter.connect(gainNode);
          osc.start();
        });
      }

      if (audioCtx.state === "suspended") audioCtx.resume();
      playing = !playing;
      btn.classList.toggle("playing", playing);
      gainNode.gain.setTargetAtTime(playing ? 0.045 : 0, audioCtx.currentTime, 0.25);
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initGateOpening();
    initPetals();
    buildDateMirrors();
    buildCountdownFrames();
    buildJharokhaFrames();
    buildCompasses();
    initCountdown();
    initScratchCard();
    initScrollAnimations();
    initGallery();
    initRSVP();
    initWishesAndHashtag();
    initMusicToggle();
  });
})();
