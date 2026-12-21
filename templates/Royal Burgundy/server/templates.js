export const ROYAL_BURGUNDY_CONFIG = {
  slug: 'royal-burgundy',
  name: 'Royal Burgundy',
  description:
    'Royal Burgundy wedding invitation that opens from an embossed burgundy envelope sealed with an ivory wax seal, onto a watercolour mandap with the Ganesh blessing, a gold monogram, a paper strip guests peel back to reveal the date, a torn-paper countdown, arch cards for both families, watercolour illustrations for every ceremony with its dress code, the venue map, a photo stack pinned with a red wax seal and an RSVP card rising out of an envelope.',
  category: 'traditional',
  tier: 'premium',
  languages: ['en', 'hi', 'gu', 'mr', 'ta', 'te', 'ur'],
  eventImages: true,
  theme: {
    primaryColor: '#5A0F1F',
    secondaryColor: '#C9A25A',
    accentColor: '#9A733A',
    headingFontClass: 'font-cinzel',
    accentFontClass: 'font-cormorant',
    bodyFontClass: 'font-cormorant'
  }
};

export const TEMPLATES = [ROYAL_BURGUNDY_CONFIG];
export const TEMPLATE_MAP = { 'royal-burgundy': ROYAL_BURGUNDY_CONFIG };

export function getDefaultInvitationContent() {
  return {
    groom: {
      firstName: 'Rahul',
      lastName: 'Verma',
      fatherName: 'Suresh Verma',
      motherName: 'Anita Verma',
      photo: '/templates/royal-burgundy/assets/groom.webp',
      about: "Loves cricket, old Bollywood songs, and his mother's rajma chawal.",
      instagram: 'rahul.verma'
    },
    bride: {
      firstName: 'Priya',
      lastName: 'Sharma',
      fatherName: 'Rakesh Sharma',
      motherName: 'Sunita Sharma',
      photo: '/templates/royal-burgundy/assets/bride.webp',
      about: 'A classical dancer who never says no to a road trip.',
      instagram: 'priya.sharma'
    },
    coupleQuote: 'Do dil ek jaan, ab shuru hoga naya safar.',
    hashtag: '#RahulWedsPriya',
    weddingDate: '2027-01-31T00:00:00.000Z',
    weddingTime: '7:00 PM',
    events: [
      {
        name: 'Haldi',
        icon: '🌼',
        date: '2027-01-28T00:00:00.000Z',
        time: '10:00 AM',
        venueName: 'Sharma Residence',
        address: 'B-12, Green Park, New Delhi',
        mapUrl: 'https://maps.google.com/?q=Green+Park+New+Delhi',
        dressCode: 'Yellow',
        note: 'Family only',
        order: 0
      },
      {
        name: 'Mehndi',
        icon: '🎨',
        date: '2027-01-29T00:00:00.000Z',
        time: '4:00 PM',
        venueName: 'The Grand Lawns',
        address: 'Sector 44, Gurugram',
        mapUrl: 'https://maps.google.com/?q=Sector+44+Gurugram',
        dressCode: 'Green & Gold',
        order: 1
      },
      {
        name: 'Sangeet',
        icon: '🎶',
        date: '2027-01-30T00:00:00.000Z',
        time: '7:00 PM',
        venueName: 'The Grand Lawns',
        address: 'Sector 44, Gurugram',
        mapUrl: 'https://maps.google.com/?q=Sector+44+Gurugram',
        dressCode: 'Festive Indo-Western',
        order: 2
      },
      {
        name: 'Wedding',
        icon: '💍',
        date: '2027-01-31T00:00:00.000Z',
        time: '7:00 PM',
        venueName: 'Shubh Vivah Banquet Hall',
        address: 'MG Road, Gurugram',
        mapUrl: 'https://maps.google.com/?q=MG+Road+Gurugram',
        lat: 28.4595,
        lng: 77.0266,
        dressCode: 'Traditional Formal',
        order: 3
      },
      {
        name: 'Reception',
        icon: '🥂',
        date: '2027-02-01T00:00:00.000Z',
        time: '8:00 PM',
        venueName: 'Shubh Vivah Banquet Hall',
        address: 'MG Road, Gurugram',
        dressCode: 'Formal',
        order: 4
      }
    ],
    story: [
      {
        title: 'We First Met',
        date: '2019-03-14',
        description: "A mutual friend's birthday party in Delhi — Rahul spilled chai on Priya's dupatta.",
        order: 0
      },
      {
        title: 'First Trip Together',
        date: '2021-06-02',
        description: 'A weekend in Manali that turned into a week — neither of us wanted to come back.',
        order: 1
      },
      {
        title: 'The Proposal',
        date: '2025-12-25',
        description: 'On a rooftop in Udaipur, under fairy lights, with both families secretly watching.',
        order: 2
      }
    ],
    gallery: [
      { url: '/templates/royal-burgundy/assets/moment-1.webp', caption: 'Hand in hand, from here to always', order: 0 },
      { url: '/templates/royal-burgundy/assets/moment-2.webp', caption: 'Every road is better together', order: 1 },
      { url: '/templates/royal-burgundy/assets/moment-3.webp', caption: 'Golden hours and a lifetime of twirls', order: 2 }
    ],
    familyMembers: [
      { name: 'Suresh Verma', relation: 'Father of the Groom', side: 'groom' },
      { name: 'Anita Verma', relation: 'Mother of the Groom', side: 'groom' },
      { name: 'Rohan Verma', relation: 'Brother of the Groom', side: 'groom' },
      { name: 'Rakesh Sharma', relation: 'Father of the Bride', side: 'bride' },
      { name: 'Sunita Sharma', relation: 'Mother of the Bride', side: 'bride' },
      { name: 'Nisha Sharma', relation: 'Sister of the Bride', side: 'bride' }
    ],
    contacts: [
      { name: 'Rohan Verma', phone: '+91 98765 43210', relation: "Groom's Brother" },
      { name: 'Nisha Sharma', phone: '+91 91234 56789', relation: "Bride's Sister" }
    ],
    theme: ROYAL_BURGUNDY_CONFIG.theme,
    scratchSection: {
      enabled: true,
      revealText: "We're Getting Married!",
      subText: 'Save the date and join us in celebration'
    }
  };
}

export const DEFAULT_PREVIEW_WISHES = [
  {
    _id: 'w1',
    name: 'Anjali Mehta',
    relation: "Priya's college friend",
    message: 'So happy for you both! Wishing you a lifetime of love and laughter.',
    approved: true
  },
  {
    _id: 'w2',
    name: 'Vikram Singh',
    relation: "Rahul's cousin",
    message: "Finally! Can't wait to dance at your sangeet, bhai.",
    approved: true
  },
  {
    _id: 'w3',
    name: 'The Kapoor Family',
    relation: 'Family friends',
    message: 'May your journey together be as beautiful as your love story.',
    approved: true
  }
];
