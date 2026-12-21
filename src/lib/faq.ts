export interface FaqItem {
  q: string;
  a: string;
}

/** The ten questions from the brief, answered for how the product actually works. */
export const FAQS: FaqItem[] = [
  {
    q: "How do I create a wedding invitation?",
    a: "Choose “Create Your Invitation”, pick the occasion and a design, then add your names, photographs and events. You can see the invitation update as you type, preview it on mobile and desktop, and publish it to your own link when it feels right.",
  },
  {
    q: "Can I upload my own photographs?",
    a: "Yes. Add a couple portrait for the opening, a photograph for any event, and up to 24 images for the gallery. JPG, PNG, WebP and GIF files up to 10 MB each are supported, and they are optimised automatically for fast loading on phones.",
  },
  {
    q: "Can I customize the invitation after selecting a template?",
    a: "Completely. Change the typography, colour palette, background, decorative motif, border, image shape and spacing. You can also switch to a different design at any time — your names, events and photographs carry over.",
  },
  {
    q: "Can I add multiple wedding functions?",
    a: "Yes. Add as many events as you need — haldi, mehendi, sangeet, the ceremony, the reception — each with its own date, times, venue, map link, description and photograph. You can reorder them whenever plans change.",
  },
  {
    q: "Will my invitation work on mobile devices?",
    a: "It is designed for phones first, because that is where most guests open it. It also looks beautiful on tablets and desktop screens, and you can check both views in the preview before you publish.",
  },
  {
    q: "Can I share my invitation through WhatsApp?",
    a: "Yes. When you publish, there is a one-tap WhatsApp share, a copy-link button, your device’s share sheet and a downloadable QR code. Shared links show a preview card with your names and date.",
  },
  {
    q: "Can guests access the invitation without creating an account?",
    a: "Always. Guests simply open the link — no app, sign-up or password. Only you need an account, to edit the invitation and see replies.",
  },
  {
    q: "Can I collect RSVPs?",
    a: "Yes. Guests can joyfully accept or regretfully decline, tell you how many people are coming, and add contact details, dietary preferences and a note. Replies appear in your dashboard, where you can search them and export a CSV.",
  },
  {
    q: "Can I edit my invitation after publishing?",
    a: "Yes. Edit anything and save — the same link updates for everyone. You can also unpublish it temporarily, change its link, or duplicate it to make a reception or save-the-date version.",
  },
  {
    q: "Can I download or print my invitation?",
    a: "Your invitation is a living web page rather than a file, so the link is what you share. You can download a QR code to print on physical cards or place cards, and use your browser’s print option for a simple paper copy.",
  },
];
