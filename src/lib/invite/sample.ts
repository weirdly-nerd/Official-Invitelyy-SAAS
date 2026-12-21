import type { InvitationContent, InvitationEvent } from "./types";

/**
 * Demonstration content. Couples, ceremonies and venues are realistic so
 * previews read like a real invitation; photographs are the studio's own
 * illustrated wedding artwork from /public/image.
 */

export const SAMPLE_PHOTOS = {
  field: "/image/wedding-field.webp",
  lakeside: "/image/preview-13.webp",
  mandap: "/image/preview-12.webp",
  evening: "/image/preview-8.webp",
  courtyard: "/image/preview-14.webp",
  palace: "/image/palace-1200.webp",
};

const GALLERY = [
  SAMPLE_PHOTOS.mandap,
  SAMPLE_PHOTOS.field,
  SAMPLE_PHOTOS.evening,
  SAMPLE_PHOTOS.lakeside,
  SAMPLE_PHOTOS.courtyard,
  SAMPLE_PHOTOS.palace,
];

function ev(
  id: string,
  name: string,
  date: string,
  startTime: string,
  endTime: string,
  venueName: string,
  venueAddress: string,
  description: string
): InvitationEvent {
  return { id, name, date, startTime, endTime, venueName, venueAddress, description };
}

const UDAIPUR_EVENTS: InvitationEvent[] = [
  ev("e1", "Haldi", "2027-02-11", "10:00", "13:00", "Aangan, The Oberoi Udaivilas", "Haridasji Ki Magri, Udaipur, Rajasthan 313001", "Turmeric, marigolds and a lot of laughter. Wear yellow, expect to get messy."),
  ev("e2", "Mehendi", "2027-02-11", "16:00", "19:30", "Lakeside Lawns, The Oberoi Udaivilas", "Haridasji Ki Magri, Udaipur, Rajasthan 313001", "Henna, folk music and chai by the water as the sun goes down."),
  ev("e3", "Sangeet", "2027-02-12", "19:30", "23:30", "Durbar Hall, City Palace", "City Palace Complex, Old City, Udaipur, Rajasthan 313001", "An evening of performances by both families. Dancing shoes encouraged."),
  ev("e4", "Wedding Ceremony", "2027-02-13", "17:00", "20:00", "Mewar Terrace, Taj Lake Palace", "Pichola Lake, Udaipur, Rajasthan 313001", "Pheras at golden hour on the lake, followed by blessings from our elders."),
  ev("e5", "Reception", "2027-02-13", "20:30", "23:59", "Zenana Mahal Courtyard", "City Palace Complex, Old City, Udaipur, Rajasthan 313001", "Dinner, toasts and our first dance under the lanterns."),
];

export const SAMPLE_CONTENT: InvitationContent = {
  occasion: "wedding",
  templateId: "the-ivory-affair",
  partnerOne: "Riya",
  partnerTwo: "Aryan",
  weddingDate: "2027-02-13",
  couplePhoto: SAMPLE_PHOTOS.field,
  monogram: "R&A",
  partnerOneFamily: "Daughter of Mrs. Neha & Mr. Sanjay Mehta",
  partnerTwoFamily: "Son of Mrs. Kavita & Mr. Rajiv Malhotra",
  invitationMessage: "Together with our families, we invite you to celebrate the beginning of our forever.",
  story:
    "We met in a crowded bookshop in Bandra, both reaching for the last copy of the same novel. Aryan let Riya have it, on the condition that she tell him how it ended over coffee. Six years, two cities and one very patient golden retriever later, we're finally writing our own ending — and we'd love for you to be there.",
  personalMessage:
    "Your presence will make our celebration even more special. We cannot wait to share these moments with you.",
  hashtag: "#RiyaWedsAryan",
  events: UDAIPUR_EVENTS,
  gallery: GALLERY,
  design: {},
  showRsvp: true,
  showCountdown: true,
  showMap: true,
  showGallery: true,
};

type Variant = Partial<InvitationContent>;

/** Per-template couples, so each preview reads as its own celebration. */
const VARIANTS: Record<string, Variant> = {
  "garden-of-forever": {
    partnerOne: "Anna",
    partnerTwo: "Joel",
    monogram: "A&J",
    couplePhoto: SAMPLE_PHOTOS.lakeside,
    partnerOneFamily: "Daughter of Mary & Thomas Varghese",
    partnerTwoFamily: "Son of Susan & Mathew Kurian",
    hashtag: "#AnnaAndJoel",
    weddingDate: "2027-01-23",
    events: [
      ev("e1", "Holy Matrimony", "2027-01-23", "11:00", "12:30", "St. Francis Church", "Fort Kochi, Kochi, Kerala 682001", "The wedding service, followed by photographs on the church lawn."),
      ev("e2", "Reception", "2027-01-23", "18:30", "22:30", "Brunton Boatyard", "Calvathy Road, Fort Kochi, Kerala 682001", "Dinner by the harbour, a toast or two and dancing."),
    ],
  },
  "the-royal-invitation": {
    partnerOne: "Devika",
    partnerTwo: "Rohan",
    monogram: "D&R",
    couplePhoto: SAMPLE_PHOTOS.evening,
    hashtag: "#DevikaWedsRohan",
  },
  "petals-and-promises": {
    occasion: "engagement",
    partnerOne: "Ananya",
    partnerTwo: "Kabir",
    monogram: "A&K",
    couplePhoto: SAMPLE_PHOTOS.lakeside,
    invitationMessage: "We said yes — now come and celebrate with us.",
    hashtag: "#AnanyaKabirForever",
    weddingDate: "2026-11-28",
    events: [
      ev("e1", "Ring Ceremony", "2026-11-28", "18:00", "20:00", "The Rose Garden, Taj Mahal Palace", "Apollo Bunder, Colaba, Mumbai 400001", "An intimate exchange of rings with our families."),
      ev("e2", "Dinner & Dancing", "2026-11-28", "20:00", "23:30", "Sea Lounge, Taj Mahal Palace", "Apollo Bunder, Colaba, Mumbai 400001", "Dinner overlooking the Gateway, and a dance floor waiting for you."),
    ],
  },
  "a-golden-beginning": {
    partnerOne: "Meera",
    partnerTwo: "Siddharth",
    monogram: "M&S",
    couplePhoto: SAMPLE_PHOTOS.mandap,
    partnerOneFamily: "Daughter of Mrs. Sunita & Mr. Anil Sharma",
    partnerTwoFamily: "Son of Mrs. Rekha & Mr. Vivek Joshi",
    hashtag: "#MeeraWedsSiddharth",
    weddingDate: "2027-02-06",
    events: [
      ev("e1", "Haldi", "2027-02-05", "09:30", "12:30", "Sharma Residence", "14 Civil Lines, Jaipur, Rajasthan 302006", "A morning of turmeric and blessings at home."),
      ev("e2", "Mehendi & Sangeet", "2027-02-05", "18:00", "23:00", "Rambagh Palace Lawns", "Bhawani Singh Road, Jaipur, Rajasthan 302005", "Henna, music and performances by both families."),
      ev("e3", "Baraat & Pheras", "2027-02-06", "18:30", "22:00", "Rambagh Palace", "Bhawani Singh Road, Jaipur, Rajasthan 302005", "The baraat arrives at 6:30 pm; pheras at the auspicious hour of 8:12 pm."),
      ev("e4", "Reception", "2027-02-07", "19:30", "23:30", "Jai Mahal Palace", "Jacob Road, Civil Lines, Jaipur, Rajasthan 302006", "An evening to celebrate the newlyweds."),
    ],
  },
  "the-modern-vow": {
    partnerOne: "Isha",
    partnerTwo: "Vikram",
    monogram: "I/V",
    couplePhoto: SAMPLE_PHOTOS.field,
    hashtag: "#IshaVikram2027",
    weddingDate: "2027-03-20",
    events: [
      ev("e1", "Welcome Drinks", "2027-03-19", "19:00", "22:00", "The Rooftop, W Goa", "Vagator Beach, Goa 403509", "Sunset cocktails to start the weekend."),
      ev("e2", "The Wedding", "2027-03-20", "16:30", "19:00", "Ozran Cliffside", "Vagator Beach, Goa 403509", "A short ceremony above the sea."),
      ev("e3", "The Party", "2027-03-20", "20:00", "23:59", "W Goa Lawns", "Vagator Beach, Goa 403509", "Dinner, a live band and no early nights."),
    ],
  },
  "the-heritage-collection": {
    partnerOne: "Lakshmi",
    partnerTwo: "Karthik",
    monogram: "L&K",
    couplePhoto: SAMPLE_PHOTOS.mandap,
    partnerOneFamily: "Daughter of Smt. Padma & Shri. Venkatesh Iyer",
    partnerTwoFamily: "Son of Smt. Geetha & Shri. Raghavan Subramanian",
    hashtag: "#LakshmiKarthikKalyanam",
    weddingDate: "2027-01-29",
    events: [
      ev("e1", "Nichayathartham", "2027-01-28", "17:00", "19:30", "Kalyana Mandapam, Mylapore", "Royapettah High Road, Mylapore, Chennai 600004", "The formal engagement and exchange of thamboolam."),
      ev("e2", "Muhurtham", "2027-01-29", "07:30", "09:00", "Kalyana Mandapam, Mylapore", "Royapettah High Road, Mylapore, Chennai 600004", "The muhurtham is between 7:45 and 8:30 am. Breakfast follows."),
      ev("e3", "Reception", "2027-01-29", "19:00", "22:30", "ITC Grand Chola", "63 Mount Road, Guindy, Chennai 600032", "Dinner and music to celebrate with friends."),
    ],
  },
  "sunset-in-udaipur": {
    partnerOne: "Riya",
    partnerTwo: "Aryan",
    couplePhoto: SAMPLE_PHOTOS.courtyard,
  },
  "the-eternal-bloom": {
    partnerOne: "Zoya",
    partnerTwo: "Imran",
    monogram: "Z&I",
    couplePhoto: SAMPLE_PHOTOS.lakeside,
    partnerOneFamily: "Daughter of Mrs. Farah & Mr. Salman Qureshi",
    partnerTwoFamily: "Son of Mrs. Nasreen & Mr. Arif Siddiqui",
    invitationMessage: "With the blessings of Allah and our families, we invite you to celebrate our nikah.",
    hashtag: "#ZoyaImranNikah",
    weddingDate: "2027-02-20",
    events: [
      ev("e1", "Mehendi", "2027-02-18", "17:00", "21:00", "Qureshi Residence", "7 Banjara Hills, Road No. 12, Hyderabad 500034", "Henna, qawwali and the family's famous haleem."),
      ev("e2", "Nikah", "2027-02-20", "12:30", "14:30", "Taj Falaknuma Palace", "Engine Bowli, Falaknuma, Hyderabad 500053", "The nikah ceremony, followed by lunch."),
      ev("e3", "Walima", "2027-02-21", "19:30", "23:00", "Chowmahalla Palace", "Motigalli, Khilwat, Hyderabad 500002", "Dinner hosted by the groom's family."),
    ],
  },
  "a-celebration-of-us": {
    occasion: "save-the-date",
    partnerOne: "Tara",
    partnerTwo: "Nikhil",
    monogram: "T+N",
    couplePhoto: SAMPLE_PHOTOS.field,
    invitationMessage: "Save the date — we're getting married in the hills, and we'd love you there.",
    hashtag: "#TaraAndNikhil",
    weddingDate: "2027-04-17",
    events: [ev("e1", "The Wedding Weekend", "2027-04-17", "12:00", "23:00", "Glenburn Tea Estate", "Darjeeling, West Bengal 734101", "Formal invitation to follow. For now, keep the weekend free.")],
  },
  "the-minimal-chapter": {
    occasion: "engagement",
    partnerOne: "Sana",
    partnerTwo: "Arjun",
    monogram: "S·A",
    couplePhoto: SAMPLE_PHOTOS.lakeside,
    invitationMessage: "A small gathering to mark a big beginning.",
    hashtag: "#SanaArjun",
    weddingDate: "2026-12-12",
    events: [ev("e1", "Engagement Dinner", "2026-12-12", "19:30", "23:00", "The Bombay Canteen", "Process House, Lower Parel, Mumbai 400013", "Dinner with the people we love most.")],
  },
  "the-sacred-union": {
    partnerOne: "Priya",
    partnerTwo: "Rahul",
    monogram: "P&R",
    couplePhoto: SAMPLE_PHOTOS.mandap,
    partnerOneFamily: "Daughter of Mrs. Anjali & Mr. Suresh Verma",
    partnerTwoFamily: "Son of Mrs. Shalini & Mr. Manoj Sharma",
    hashtag: "#PriyaWedsRahul",
    weddingDate: "2027-01-24",
    events: [
      ev("e1", "Ganesh Puja", "2027-01-22", "09:00", "11:00", "Verma Residence", "22 Hazratganj, Lucknow, Uttar Pradesh 226001", "Seeking blessings to begin the celebrations."),
      ev("e2", "Haldi & Mehendi", "2027-01-23", "11:00", "18:00", "Taj Mahal Lucknow", "Vipin Khand, Gomti Nagar, Lucknow 226010", "A day of colour, henna and music."),
      ev("e3", "Shubh Vivah", "2027-01-24", "19:00", "23:30", "Taj Mahal Lucknow", "Vipin Khand, Gomti Nagar, Lucknow 226010", "Varmala, pheras and dinner."),
    ],
  },
};

export function sampleContentFor(templateId: string): InvitationContent {
  return { ...SAMPLE_CONTENT, ...(VARIANTS[templateId] ?? {}), templateId };
}
