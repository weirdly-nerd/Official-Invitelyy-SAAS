export interface Template {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  features: string[];
  isNew: boolean;
  previewImage: string;
  previewUrl?: string;
  colors: string[];
}

export const TEMPLATE_CATEGORIES = [
  "All Templates",
  "Hindu Wedding",
  "Royal Heritage",
  "3D Immersive",
  "Muslim Wedding",
  "Punjabi",
  "Floral",
  "South Indian",
  "Vintage",
] as const;

export const templates: Template[] = [
  {
    id: "royal-burgundy",
    name: "Royal Burgundy",
    category: "Royal Heritage",
    price: 2000,
    description: "Rich burgundy tones with a wax-sealed envelope reveal and golden filigree borders.",
    features: ["Wax Seal Envelope", "Scratch Reveal", "RSVP Tracking", "Countdown Timer"],
    isNew: true,
    previewImage: "/template_thumbnail/royal-burgundy.webp",
    previewUrl: "/templates/royal-burgundy/index.html",
    colors: ["#8B1A4A", "#D4A574"],
  },
  {
    id: "royal-gateway",
    name: "The Royal Gateway",
    category: "3D Immersive",
    price: 2000,
    description:
      "Jewel-toned Rajasthani palace invitation that opens through a carved peacock gateway, with a sunset palace hero, painted jharokha portrait frames, velvet scrolls that unroll for every ceremony, a gilded 3D photo gallery, live countdown and RSVP.",
    features: ["Peacock Gate Opening", "Sunset Palace Hero", "Velvet Scroll Ceremonies", "Gilded 3D Gallery"],
    isNew: false,
    previewImage: "/template_thumbnail/royal-gateway.webp",
    previewUrl: "/templates/royal-gateway/index.html",
    colors: ["#1A5F3A", "#D4A94B"],
  },
  {
    id: "royal-lotus",
    name: "The Royal Lotus",
    category: "Hindu Wedding",
    price: 2000,
    description: "Elegant lotus-inspired theme with golden accents and floating petal animations.",
    features: ["Lotus Animation", "Golden Accents", "RSVP Tracking", "Multi-event"],
    isNew: false,
    previewImage: "/template_thumbnail/royal-lotus.webp",
    colors: ["#C48A58", "#FAF5EE"],
  },
];

export function getTemplateById(id: string) {
  return templates.find((t) => t.id === id);
}

export function getTemplatesByCategory(category: string) {
  if (category === "All Templates") return templates;
  return templates.filter((t) => t.category === category);
}
