import type { InteractiveId, SectionKey, TemplateConfig } from "./types";

/**
 * Designs that draw the whole invitation themselves, from public/interactive.
 * The fonts, colours and layout here are not used to draw them. They describe
 * the design in the admin console and stand in if its page cannot be shown.
 */

const SECTIONS: SectionKey[] = ["hero", "couple", "countdown", "schedule", "gallery", "message", "rsvp", "closing"];
const LAYOUT: TemplateConfig["layout"] = { hero: "minimal", schedule: "list", gallery: "grid", imageShape: "rect", headingCase: "title", align: "center" };

type InteractiveDetails = Omit<TemplateConfig, "id" | "layout" | "border" | "texture" | "sections" | "previewImage" | "interactive" | "isNew" | "source"> & {
  id: InteractiveId;
};

const DESIGNS: InteractiveDetails[] = [
  {
    id: "patang",
    name: "Patang",
    categories: ["interactive", "indian", "contemporary"],
    descriptor: "Pull the string and your kite climbs",
    description:
      "Guests pull the string, hand over hand, until your kite clears the rooftops. The countdown flies one kite for every week left. Made for Gujarati and January weddings.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "dmsans", body: "dmsans", script: "pinyon" },
    colors: { background: "#A8DBE8", surface: "#FFE3A3", ink: "#211B57", muted: "#4A4580", accent: "#D61F69", accent2: "#FFC21A" },
    ornament: "none",
  },
  {
    id: "shaadi-express",
    name: "Shaadi Express",
    categories: ["interactive", "indian", "contemporary"],
    descriptor: "Punch the ticket and the train pulls out",
    description:
      "Guests punch a train ticket, the garlanded train pulls out, and your names are on the station board. Each event is a stop on the line. For two cities, big families and a sense of humour.",
    occasions: ["wedding"],
    fonts: { heading: "jost", body: "manrope", script: "pinyon" },
    colors: { background: "#F3E8CD", surface: "#E9D9B0", ink: "#17120F", muted: "#5C5046", accent: "#6B1720", accent2: "#F4C21F" },
    ornament: "none",
  },
  {
    id: "genda",
    name: "Genda",
    categories: ["interactive", "traditional", "indian", "floral"],
    descriptor: "Part a curtain of marigolds",
    description:
      "Guests part a curtain of marigold strings with a finger. One flower comes off the string every morning until the day. For Haldi lovers and loud families.",
    occasions: ["wedding"],
    fonts: { heading: "marcellus", body: "dmsans", script: "pinyon" },
    colors: { background: "#0F3A26", surface: "#1D5A3B", ink: "#FFF0C9", muted: "#D8CDA4", accent: "#FFC22E", accent2: "#F58A07" },
    ornament: "florals",
  },
  {
    id: "noor",
    name: "Noor",
    categories: ["interactive", "muslim", "traditional"],
    descriptor: "Raise the light behind a carved screen",
    description:
      "Guests raise the light behind a carved stone screen and pass through a star. It shows the Hijri date and the moon you will have that night. For a nikah and walima.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "marcellus", body: "manrope", script: "pinyon" },
    colors: { background: "#F0E4CF", surface: "#FBF5E8", ink: "#1D2B33", muted: "#5B6468", accent: "#0F5A57", accent2: "#E2A73C" },
    ornament: "arch",
  },
  {
    id: "saat-sur",
    name: "Saat Sur",
    categories: ["interactive", "traditional", "indian"],
    descriptor: "Run a finger across seven sitar strings",
    description:
      "Guests run a finger across seven strings and hear the scale, played live in the page. For musicians, and anyone marrying one.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "marcellus", body: "manrope", script: "pinyon" },
    colors: { background: "#2C0E10", surface: "#571D18", ink: "#F7ECD6", muted: "#D9C3A8", accent: "#E2A73C", accent2: "#0F5A57" },
    ornament: "paisley",
  },
  {
    id: "ek-teeli",
    name: "Ek Teeli",
    categories: ["interactive", "contemporary", "indian"],
    descriptor: "Strike a match to light the page",
    description:
      "Guests strike a match and its flame lights the page. Each event is a matchbox that slides open, and one match burns down every hour. For colour lovers and couples who met by chance.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "bodoni", body: "dmsans", script: "pinyon" },
    colors: { background: "#F7E6C4", surface: "#F5B21A", ink: "#1C1511", muted: "#5E4F41", accent: "#D2301C", accent2: "#0B6E69" },
    ornament: "none",
  },
  {
    id: "deepdaan",
    name: "Deepdaan",
    categories: ["interactive", "traditional", "indian", "destination"],
    descriptor: "Set a lamp afloat on the river",
    description:
      "Guests push a lamp off from the steps and it drifts out to join the others, with your names shining back from the water. For evening weddings near water.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "marcellus", body: "dmsans", script: "pinyon" },
    colors: { background: "#1B2150", surface: "#0D1230", ink: "#F3E6DA", muted: "#C9BFC9", accent: "#FFB347", accent2: "#E0A985" },
    ornament: "lotus",
  },
  {
    id: "pulli",
    name: "Pulli",
    categories: ["interactive", "south-indian", "traditional"],
    descriptor: "Trace a kolam drawn from your names",
    description:
      "A kolam in one line, drawn from the letters of your names. Guests trace it to come in, and each gets a small one made from their own name. For South Indian weddings and early muhurthams.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "marcellus", body: "manrope", script: "pinyon" },
    colors: { background: "#5F2212", surface: "#8A3820", ink: "#FCF4E5", muted: "#E5CDB8", accent: "#E9AC30", accent2: "#2F4A35" },
    ornament: "mandala",
  },
  {
    id: "azulejo",
    name: "Azulejo",
    categories: ["interactive", "christian", "destination"],
    descriptor: "Turn twelve tiles until the church stands",
    description:
      "Guests turn twelve crooked tiles the right way until a white church stands on its hill, with a boat below. For Goan weddings and church weddings.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "playfair", body: "dmsans", script: "pinyon" },
    colors: { background: "#C3D5F0", surface: "#FAFBF7", ink: "#14285F", muted: "#3F4E78", accent: "#1D3F94", accent2: "#EFB82A" },
    ornament: "none",
  },
  {
    id: "antardesi",
    name: "Antardesi",
    categories: ["interactive", "contemporary", "indian"],
    descriptor: "Unfold a blue inland letter",
    description:
      "Guests unfold an inland letter, fold by fold, to read your handwriting. Each event is a page, postmarked with its date. For long-distance couples and people who keep letters.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "parisienne", body: "manrope", script: "pinyon" },
    colors: { background: "#A9CBE2", surface: "#C4DCEC", ink: "#16305F", muted: "#33466B", accent: "#A32A25", accent2: "#EFE9DB" },
    ornament: "none",
  },
  {
    id: "kasavu",
    name: "Kasavu",
    categories: ["interactive", "south-indian", "minimalist"],
    descriptor: "Light the five wicks of a brass lamp",
    description:
      "Guests light a brass lamp and the room warms to cream and gold. The pookalam loses a ring of petals as the day comes near. For Kerala weddings and quiet taste.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "marcellus", body: "manrope", script: "pinyon" },
    colors: { background: "#FAF6EA", surface: "#FFFDF5", ink: "#26231A", muted: "#6A6450", accent: "#7F5A10", accent2: "#17452F" },
    ornament: "line",
  },
  {
    id: "bandhej",
    name: "Bandhej",
    categories: ["interactive", "rajasthani", "traditional", "indian"],
    descriptor: "Untie the knots in the cloth",
    description:
      "Guests untie tie-dye knots and rings of dots open on the cloth. Your names are written in the same dots. For Rajasthani and Kutchi weddings.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "marcellus", body: "dmsans", script: "pinyon" },
    colors: { background: "#A80F2B", surface: "#8A0C23", ink: "#FFF4E0", muted: "#F6D9C8", accent: "#FFCB2E", accent2: "#0C5B45" },
    ornament: "paisley",
  },
  {
    id: "first-show",
    name: "First Show",
    categories: ["interactive", "contemporary"],
    descriptor: "Turn the crank and the film begins",
    description:
      "Guests turn a projector through its countdown, and your names come up in lights. Each event is a reel. For film people and Bombay romances.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "bodoni", body: "jost", script: "pinyon" },
    colors: { background: "#12100E", surface: "#26211C", ink: "#F4ECD9", muted: "#C2B8A5", accent: "#FFD45A", accent2: "#C9251B" },
    ornament: "none",
  },
  {
    id: "parchin",
    name: "Parchin",
    categories: ["interactive", "royal", "indian", "floral"],
    descriptor: "Set the last stones in a marble flower",
    description:
      "Guests set the last stones of an inlaid flower, in carnelian, lapis and jade, and the vine keeps growing down the page. For daylight weddings and old gardens.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "marcellus", body: "manrope", script: "pinyon" },
    colors: { background: "#E9ECEA", surface: "#F6F7F5", ink: "#1B2340", muted: "#5A6176", accent: "#1D3D8F", accent2: "#B23C25" },
    ornament: "botanical",
  },
  {
    id: "gaanth",
    name: "Gaanth",
    categories: ["interactive", "minimalist", "contemporary"],
    descriptor: "Pull two threads into one knot",
    description:
      "Guests pull two threads until they hold in one knot, and it ties again at every event. There are no flowers and nothing extra. For two faiths, two languages, or no fuss at all.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "cormorant", body: "cormorant", script: "pinyon" },
    colors: { background: "#E3EAEC", surface: "#F2F6F7", ink: "#1C2240", muted: "#5B617A", accent: "#CF3319", accent2: "#232D74" },
    ornament: "none",
  },
  {
    id: "arundhati",
    name: "Arundhati",
    categories: ["interactive", "traditional", "indian"],
    descriptor: "Join seven stars to find Arundhati",
    description:
      "Guests join seven stars and find Arundhati and Vashistha, the pair every couple is shown on the wedding night. For night ceremonies and stargazers.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "marcellus", body: "dmsans", script: "pinyon" },
    colors: { background: "#0B2A30", surface: "#0B4A4F", ink: "#D3E7DA", muted: "#9FC0B2", accent: "#FF9D3C", accent2: "#C9EAD8" },
    ornament: "none",
  },
];

export const INTERACTIVE_TEMPLATES: TemplateConfig[] = DESIGNS.map((design) => ({
  ...design,
  layout: LAYOUT,
  border: "none",
  texture: "none",
  sections: SECTIONS,
  previewImage: `/template_thumbnail/interactive/${design.id}.webp`,
  interactive: design.id,
  isNew: true,
  source: "builtin",
}));
