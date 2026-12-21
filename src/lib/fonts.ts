import {
  Bodoni_Moda,
  Cinzel,
  Cormorant_Garamond,
  DM_Sans,
  Great_Vibes,
  Italiana,
  Jost,
  Manrope,
  Marcellus,
  Parisienne,
  Pinyon_Script,
  Playfair_Display,
} from "next/font/google";

/* Brand faces: preloaded, used across the marketing site and app. */
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const pinyon = Pinyon_Script({
  variable: "--font-pinyon",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

/* Template faces: only used inside invitations, so not preloaded. */
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

const dmSans = DM_Sans({
  variable: "--font-dmsans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  preload: false,
});

const italiana = Italiana({
  variable: "--font-italiana",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

const marcellus = Marcellus({
  variable: "--font-marcellus-t",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});

const jost = Jost({
  variable: "--font-jost-t",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
  preload: false,
});

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  preload: false,
});

const greatVibes = Great_Vibes({
  variable: "--font-greatvibes",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});

const parisienne = Parisienne({
  variable: "--font-parisienne",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});

export const fontVariables = [
  cormorant,
  manrope,
  pinyon,
  playfair,
  dmSans,
  italiana,
  bodoni,
  marcellus,
  jost,
  cinzel,
  greatVibes,
  parisienne,
]
  .map((f) => f.variable)
  .join(" ");
