/* ==========================================================================
   Multi-Palette Luxury Theme Definitions
   ========================================================================== */

export const PALETTES = [
  {
    id: "royal-crimson",
    name: "Royal Crimson & Gold",
    short: "Crimson",
    swatches: ["#8b131d", "#dea645", "#fbf2e1"]
  },
  {
    id: "emerald-gold",
    name: "Emerald & Antique Gold",
    short: "Emerald",
    swatches: ["#0f4c3a", "#d4a645", "#f6f4ea"]
  },
  {
    id: "midnight-sapphire",
    name: "Midnight Sapphire & Champagne",
    short: "Sapphire",
    swatches: ["#172e5c", "#d9b87c", "#f4f5f9"]
  },
  {
    id: "velvet-plum",
    name: "Velvet Plum & Rose Gold",
    short: "Plum",
    swatches: ["#5b1b46", "#d89b88", "#fbf2f4"]
  }
];

export function isValidPalette(id) {
  return PALETTES.some((p) => p.id === id);
}

export function applyPalette(id) {
  const chosen = isValidPalette(id) ? id : "royal-crimson";
  document.documentElement.setAttribute("data-palette", chosen);
  return chosen;
}
