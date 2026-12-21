/* ==========================================================================
   Custom Inline SVG Lotus Crest Dividers & Corner Filigrees
   ========================================================================== */

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Custom inline SVG ornate lotus crest divider using currentColor.
 */
export function buildOrnateDividers() {
  document.querySelectorAll("[data-ornate-divider]").forEach((host) => {
    host.innerHTML = `
      <svg class="rlo-crest-divider-svg" viewBox="0 0 260 28" fill="none" aria-hidden="true" xmlns="${SVG_NS}">
        <line x1="6" y1="14" x2="98" y2="14" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.52"/>
        <circle cx="102" cy="14" r="1.6" fill="currentColor" fill-opacity="0.82"/>
        <path d="M108 14 L114 9 L120 14 L114 19 Z" stroke="currentColor" stroke-width="1" fill="currentColor" fill-opacity="0.18"/>
        <!-- Central Lotus Motif -->
        <path d="M130 3 C133 8 134 12 130 17 C126 12 127 8 130 3 Z" fill="currentColor" fill-opacity="0.92"/>
        <path d="M130 17 C124 14 121 9 122 6 C125 8 128 12 130 17 Z" fill="currentColor" fill-opacity="0.68"/>
        <path d="M130 17 C136 14 139 9 138 6 C135 8 132 12 130 17 Z" fill="currentColor" fill-opacity="0.68"/>
        <path d="M123 19 Q130 22 137 19" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>
        <circle cx="130" cy="23.5" r="1.4" fill="currentColor"/>
        <path d="M140 14 L146 9 L152 14 L146 19 Z" stroke="currentColor" stroke-width="1" fill="currentColor" fill-opacity="0.18"/>
        <circle cx="158" cy="14" r="1.6" fill="currentColor" fill-opacity="0.82"/>
        <line x1="162" y1="14" x2="254" y2="14" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.52"/>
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
    if (card.querySelector(".rlo-filigree")) return;
    ["tl", "tr", "bl", "br"].forEach((pos) => {
      const svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("viewBox", "0 0 26 26");
      svg.setAttribute("fill", "none");
      svg.setAttribute("aria-hidden", "true");
      svg.classList.add("rlo-filigree", pos);
      svg.innerHTML = cornerPath;
      card.appendChild(svg);
    });
  });
}
