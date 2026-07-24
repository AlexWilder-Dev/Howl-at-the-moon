/**
 * Every printed fact on the site lives here, and everything here traces to
 * https://www.hoxtonpub.com (see the accuracy notes in SHOWBILL.md).
 * Unknowns are handled in voice, never as placeholders — the specifics the
 * client still owes us are listed in CONTENT-TODO.md.
 */
export const CONTENT = {
  name: 'Howl at the Moon',
  voice:
    "An independent neighbourhood pub in Hoxton that doesn't take itself too seriously, doing proper food and booze, seriously well.",

  address: {
    street: '178 Hoxton Street',
    city: 'London',
    postcode: 'N1 5LH',
  },
  mapsUrl: 'https://maps.google.com/?q=Howl+at+the+Moon,+178+Hoxton+Street,+London+N1+5LH',

  phoneDisplay: '+44 20 7688 1970',
  phoneShort: '020 7688 1970',
  phoneHref: 'tel:+442076881970',

  // Their site prints "@hoxtonhowl" in places, but every live link is howlhoxton.
  instagramHandle: '@howlhoxton',
  instagramUrl: 'https://www.instagram.com/howlhoxton',
  tiktokHandle: '@howlhoxton',
  tiktokUrl: 'https://www.tiktok.com/@howlhoxton',

  // Verified from the page source (the hours live inside an Elementor tab widget).
  hours: [
    { days: 'Mon–Thu', time: '12pm–11pm' },
    { days: 'Fri', time: '12pm–1am' },
    { days: 'Sat', time: '12pm–1am' },
    { days: 'Sun', time: '12pm–11pm' },
  ],
  hoursLine: 'MON–THU 12–11PM · FRI & SAT 12PM–1AM · SUN 12–11PM',

  taco: {
    kitchen: 'Thrift Taco',
    handle: '@thrift_taco',
    igUrl: 'https://www.instagram.com/thrift_taco',
    resident: 'Thrift Taco, our resident kitchen. Seven days.',
    quote: 'Seriously good tacos, nachos and spice bags. Bold flavours, cooked expertly.',
    menuLead: 'Menu? Ask at the bar. Or stalk',
  },

  session: {
    satStub: 'SAT 2–4PM',
    sunStub: 'SUN 6–8PM',
    sub: 'seisiún',
    intro: 'Weekends are for sharing drinks with friends while listening to great music.',
    body:
      'Join us at Howl At The Moon where you can drink creamy Guinness, cracking Craft beers and tap your feet to the infectious beats of the fiddle, bodhrán, tin whistle, and more.',
    bookHere: 'Book here',
    bookTail:
      'to secure your seats and enjoy the magic of a live seisiún that brings a taste of Ireland to Hoxton. Sláinte! 🍻🎶',
  },

  alsoTrue: [
    { word: 'RUGBY', tail: 'big screen, banging audio.' },
    { word: 'QUIZ', tail: 'yes. Day? Ask at the bar.' },
    { word: 'BEER', tail: 'quality craft, on rotation.' },
    { word: 'DOGS', tail: 'open paws.' },
  ],

  book: {
    viaLine: 'Books via Tebi.',
    cta: 'Finish on Tebi ↗',
    orRing: 'or ring',
  },
  // TODO(client): replace with the pub's real Tebi reservations URL.
  // Until then the CTA lands on their own site, so nothing on the page dead-ends.
  tebiUrl: 'https://www.hoxtonpub.com/',

  footer: '© HOWL AT THE MOON',
  runEnds: 'the print run ends here — see you at the bar.',
  galleryLead: 'from the camera roll —',

  credit: { name: 'Alex Wilder', url: 'https://alexwilder.vercel.app/' },
} as const;
