/* ==========================================================================
   Custom Inline SVG Ornaments, Corner Filigrees & Jharokha Frames
   ========================================================================== */

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Custom inline SVG ornate crest divider (lotus/floral motif + flanking lines using currentColor).
 */
export function buildOrnateDividers() {
  document.querySelectorAll("[data-ornate-divider]").forEach((host) => {
    host.innerHTML = `
      <svg class="rgw-crest-divider-svg" viewBox="0 0 260 28" fill="none" aria-hidden="true" xmlns="${SVG_NS}">
        <line x1="6" y1="14" x2="98" y2="14" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.5"/>
        <circle cx="102" cy="14" r="1.6" fill="currentColor" fill-opacity="0.8"/>
        <path d="M108 14 L114 9 L120 14 L114 19 Z" stroke="currentColor" stroke-width="1" fill="currentColor" fill-opacity="0.18"/>
        <!-- Central Lotus Motif -->
        <path d="M130 3 C133 8 134 12 130 17 C126 12 127 8 130 3 Z" fill="currentColor" fill-opacity="0.9"/>
        <path d="M130 17 C124 14 121 9 122 6 C125 8 128 12 130 17 Z" fill="currentColor" fill-opacity="0.68"/>
        <path d="M130 17 C136 14 139 9 138 6 C135 8 132 12 130 17 Z" fill="currentColor" fill-opacity="0.68"/>
        <path d="M123 19 Q130 22 137 19" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>
        <circle cx="130" cy="23.5" r="1.4" fill="currentColor"/>
        <path d="M140 14 L146 9 L152 14 L146 19 Z" stroke="currentColor" stroke-width="1" fill="currentColor" fill-opacity="0.18"/>
        <circle cx="158" cy="14" r="1.6" fill="currentColor" fill-opacity="0.8"/>
        <line x1="162" y1="14" x2="254" y2="14" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.5"/>
      </svg>`;
  });
}

/**
 * Inject delicate corner filigree SVGs (tl, tr, bl, br) into family & story cards.
 */
export function buildCornerFiligrees() {
  const cornerPath = `
    <path d="M2 22 L2 5 Q2 2 5 2 L22 2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M2 13 Q9 13 13 9 Q13 2 13 2" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.7" fill="none"/>
    <circle cx="6.5" cy="6.5" r="1.8" fill="currentColor"/>
    <circle cx="2" cy="22" r="1.2" fill="currentColor" fill-opacity="0.7"/>
    <circle cx="22" cy="2" r="1.2" fill="currentColor" fill-opacity="0.7"/>`;

  document.querySelectorAll("[data-filigree-card]").forEach((card) => {
    if (card.querySelector(".rgw-filigree")) return;
    ["tl", "tr", "bl", "br"].forEach((pos) => {
      const svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("viewBox", "0 0 26 26");
      svg.setAttribute("fill", "none");
      svg.setAttribute("aria-hidden", "true");
      svg.classList.add("rgw-filigree", pos);
      svg.innerHTML = cornerPath;
      card.appendChild(svg);
    });
  });
}

export function buildDateMirrors() {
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

export function buildCountdownFrames() {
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

export function buildJharokhaFrames() {
  const archPath = "M17 118 L17 47 A5.8829 5.8829 0 0 1 18.4028 37.6157 A4.7761 4.7761 0 0 1 22.2222 30.9259 A4.5982 4.5982 0 0 1 27.875 26.125 A4.8609 4.8609 0 0 1 34.7778 22.4074 A5.1549 5.1549 0 0 1 42.3472 18.9676 A5.3445 5.3445 0 0 1 50 15 A5.3445 5.3445 0 0 1 57.6528 18.9676 A5.1549 5.1549 0 0 1 65.2222 22.4074 A4.8609 4.8609 0 0 1 72.125 26.125 A4.5982 4.5982 0 0 1 77.7778 30.9259 A4.7761 4.7761 0 0 1 81.5972 37.6157 A5.8829 5.8829 0 0 1 83 47 L83 118";

  document.querySelectorAll("[data-jharokha-frame]").forEach((box, idx) => {
    if (box.querySelector(".rgw-jharokha-svg")) return;
    const uid = `jf-${idx}-${Math.random().toString(36).slice(2, 5)}`;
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

export function buildCompasses() {
  document.querySelectorAll("[data-compass]").forEach((host) => {
    host.innerHTML = `
      <svg viewBox="-50 -50 100 100" class="rgw-compass-svg" aria-hidden="true" xmlns="${SVG_NS}">
        <circle r="46" fill="rgba(18, 8, 12, 0.55)" stroke="var(--rb-gold-l)" stroke-width="2"/>
        <circle r="40" fill="none" stroke="var(--rb-gold-l)" stroke-width="0.8" stroke-dasharray="1 4"/>
        <path d="M0 -38 L6 0 L0 6 L-6 0 Z" transform="rotate(0)" fill="#e3354f" stroke="#6b3d07" stroke-width="0.6"/>
        <path d="M0 -38 L6 0 L0 6 L-6 0 Z" transform="rotate(90)" fill="var(--rb-gold-l)" stroke="#6b3d07" stroke-width="0.6"/>
        <path d="M0 -38 L6 0 L0 6 L-6 0 Z" transform="rotate(180)" fill="var(--rb-gold-l)" stroke="#6b3d07" stroke-width="0.6"/>
        <path d="M0 -38 L6 0 L0 6 L-6 0 Z" transform="rotate(270)" fill="var(--rb-gold-l)" stroke="#6b3d07" stroke-width="0.6"/>
        <path d="M0 -24 L3.5 0 L-3.5 0 Z" transform="rotate(45)" fill="var(--rb-gold)"/>
        <path d="M0 -24 L3.5 0 L-3.5 0 Z" transform="rotate(135)" fill="var(--rb-gold)"/>
        <path d="M0 -24 L3.5 0 L-3.5 0 Z" transform="rotate(225)" fill="var(--rb-gold)"/>
        <path d="M0 -24 L3.5 0 L-3.5 0 Z" transform="rotate(315)" fill="var(--rb-gold)"/>
        <circle r="4" fill="var(--rb-ivory)" stroke="#6b3d07" stroke-width="0.6"/>
        <text y="-41" text-anchor="middle" font-size="9" fill="var(--rb-ivory)" font-family="serif">N</text>
      </svg>`;
  });
}

export function makeGildedFrameSvg(idx) {
  const uid = `gf-${idx}`;
  const archInner = "M13 126 L13 56 A5.5747 5.5747 0 0 1 14.2099 47.0904 A4.5440 4.5440 0 0 1 17.5364 40.5598 A4.2541 4.2541 0 0 1 22.5248 35.8484 A4.3971 4.3971 0 0 1 28.7201 32.3965 A4.6331 4.6331 0 0 1 35.6676 29.6443 A4.7749 4.7749 0 0 1 42.9125 27.0321 A4.7795 4.7795 0 0 1 50 24 A4.7795 4.7795 0 0 1 57.0875 27.0321 A4.7749 4.7749 0 0 1 64.3324 29.6443 A4.6331 4.6331 0 0 1 71.2799 32.3965 A4.3971 4.3971 0 0 1 77.4752 35.8484 A4.2541 4.2541 0 0 1 82.4636 40.5598 A4.5440 4.5440 0 0 1 85.7901 47.0904 A5.5747 5.5747 0 0 1 87 56 L87 126";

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
