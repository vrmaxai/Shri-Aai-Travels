import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 480;          // 2 to 8 lines ke liye exact token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Shri Aai Travels And Car Taxi Rental Services, Indore)
   Proprietor: Gaurav Vijay Kulkarni (Owner-cum-Driver with ~25 Years Experience)
   Address: Basant Avenue 24, Narayan Bagh, Indore, Madhya Pradesh 452007
   Timings: Open 24 Hours | Rating: 5.0★ | Phone: +91 98938 34082
   Specialties & Fleet Analyzed from Google Profile:
   1. Regional Pilgrimage & Heritage Tour Packages:
      - Ujjain (Mahakaleshwar Darshan), Omkareshwar Jyotirlinga,
        Maheshwar (Ahilya Fort / Narmada Ghat) & Mandu heritage tours
   2. Airport Transfers & Local Indore City Travel:
      - 24x7 punctual airport pickup & drop (Indore / Bhopal airports)
      - Comfortable local sightseeing & business/family city rides in Indore
   3. All-India Outstation Trips:
      - Safe, well-planned outstation journeys across Madhya Pradesh & India
   4. Complete Fleet for Every Group Size:
      - Clean AC Sedans, SUVs (Innova/Ertiga/Cruiser), Tempo Travellers & Buses
   5. Personal Owner-cum-Driver Reliability (25+ Years):
      - Run hands-on by Gaurav Vijay Kulkarni with ~25 years of safe driving
        experience, honest fair pricing, clean vehicles and punctual pickups
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Gaurav Vijay Kulkarni';
const SHOP_WORD = 'car rental, taxi service and tour travel agency';
const PRODUCT_WORD = 'an Indore taxi, airport transfer, Ujjain-Omkareshwar-Maheshwar-Mandu tour or outstation trip';

// Trip & Fleet Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'ujjain|mahakal|omkareshwar|maheshwar|mandu|darshan|tour package', w: 10, variants: [['Ujjain & Omkareshwar Darshan Tour', 5], ['Maheshwar & Mandu Tour Package', 4]] },
  { n: 'airport|pickup|drop|flight|transfer|24 hour',                     w: 9,  variants: [['Indore Airport Pickup & Drop', 5], ['24x7 Airport Transfer Taxi', 3]] },
  { n: 'outstation|highway|all india|long trip|family trip',              w: 9,  variants: [['Outstation Family Trip', 4], ['All-India Outstation Cab', 3]] },
  { n: 'sedan|suv|tempo traveller|bus|innova|ertiga|ac car|clean car',    w: 9,  variants: [['Clean AC Sedan / SUV Cab', 4], ['Tempo Traveller for Group Tour', 4], ['Bus Booking for Group Travel', 2]] },
  { n: 'local|city|indore|sightseeing|narayan bagh',                      w: 8,  variants: [['Indore Local City Taxi', 4], ['Indore Sightseeing Cab', 3]] },
];

// Dedicated Local SEO Keywords covering Indore, Narayan Bagh & MP Pilgrimage/Tour Routes
const SEO_KEYWORDS = [
  'best taxi service in Indore',
  'Shri Aai Travels Indore Madhya Pradesh',
  'car rental service in Narayan Bagh Indore',
  'Indore to Ujjain Omkareshwar taxi service',
  'best cab service for Maheshwar and Mandu tour',
  '24 hour airport taxi in Indore',
  'outstation cab booking in Indore MP',
  'Tempo Traveller and bus rental in Indore',
  'safe family taxi service in Indore',
  'trusted travel agency in Indore Madhya Pradesh',
  'Indore to Mahakaleshwar Ujjain cab package',
  'clean AC sedan and SUV rental in Indore',
  'reliable owner driven taxi in Indore',
  'local sightseeing cab service in Indore',
  'affordable car rental in Indore 452007',
  'experienced driver taxi service in Indore',
  'best pilgrimage tour cab from Indore',
  'top rated travel agency in Narayan Bagh Indore',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — covering 100% of Travel, Fleet & Owner-Driver Trust
const TOPICS = {
  location: {
    id: 'location',
    text: 'the reliable Indore base: operating smoothly from Narayan Bagh in Indore, Madhya Pradesh, with prompt doorstep pickup anywhere in Indore 24 hours a day',
    must: /indore|narayan bagh|basant avenue|madhya pradesh|mp|452007|location|pickup|city|doorstep/i,
  },
  pilgrimage_tours: {
    id: 'pilgrimage_tours',
    text: 'Ujjain, Omkareshwar, Maheshwar and Mandu tour packages: well-planned regional pilgrimage and sightseeing itineraries covering Mahakaleshwar, Omkareshwar, Maheshwar and Mandu without any rush',
    must: /ujjain|mahakal|mahakaleshwar|omkareshwar|maheshwar|mandu|darshan|temple|tour|package|itinerary|pilgrimage|sightseeing/i,
  },
  airport_transfers: {
    id: 'airport_transfers',
    text: 'punctual 24x7 airport transfers: on-time early morning or late-night airport pickup and drop with zero waiting stress',
    must: /airport|flight|pickup|pick up|drop|transfer|24|early morning|late night|on time|punctual/i,
  },
  outstation_trips: {
    id: 'outstation_trips',
    text: 'smooth outstation trips across India: comfortable highway driving, well-planned routes and stress-free long-distance travel for families and groups',
    must: /outstation|highway|long trip|journey|trip|route|routes|india|travel|distance|drive|driving/i,
  },
  fleet_options: {
    id: 'fleet_options',
    text: 'clean fleet for every group size: neat, well-maintained AC sedans, SUVs, Tempo Travellers and buses with fresh interiors and strong cooling',
    must: /car|cab|sedan|suv|tempo|traveller|traveler|bus|vehicle|fleet|clean|neat|ac|cooling|maintained|comfortable/i,
  },
  owner_driver_trust: {
    id: 'owner_driver_trust',
    text: '25 years of hands-on owner-cum-driver experience: Gaurav ji’s calm, safe driving and personal local knowledge make every family trip feel completely secure',
    must: /gaurav|kulkarni|owner|driver|25|years|experience|experienced|safe|safety|driving|personal|trust|trusted|calm|local/i,
  },
  local_city_travel: {
    id: 'local_city_travel',
    text: 'convenient local Indore city travel: easy full-day or point-to-point cab service around Indore for family visits, shopping or business work',
    must: /local|city|indore|sightseeing|full day|ride|rides|business|shopping|around|travel/i,
  },
  punctuality_planning: {
    id: 'punctuality_planning',
    text: 'punctuality and well-planned trips: arrived ahead of schedule, guided nicely on temple darshan timings and kept the entire itinerary running smoothly',
    must: /punctual|on time|time|timely|plan|planned|planning|schedule|smooth|darshan|timing|organized|reliable/i,
  },
  fair_pricing: {
    id: 'fair_pricing',
    text: 'fair and transparent pricing: honest rates with no hidden charges or last-minute surprises, giving genuine value for money (do not mention exact rupee amounts)',
    must: /price|pricing|rate|rates|fare|fair|transparent|honest|reasonable|affordable|budget|value|worth|hidden/i,
  },
  family_safety: {
    id: 'family_safety',
    text: 'safe for families, elders and solo travellers: respectful behaviour, smooth braking on ghats/highways and extra care for senior citizens and kids',
    must: /family|families|elders|parents|kids|women|solo|safe|safety|secure|respectful|polite|care|comfortable/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted repeat travel partner: will always book Shri Aai Travels whenever visiting Indore, Ujjain or Omkareshwar and gladly recommend them to relatives and friends',
    must: /again|next|always|regular|repeat|recommend|friends|relatives|family|dependable|reliable/i,
  },
};

// Frontend shri-aai-travels/app/page.js ke exact chip labels (bilkul same rahenge)
const CHIPS = {
  'Ujjain & Omkareshwar Tour': {
    id: 'chip_ujjain_omkareshwar',
    text: 'well-planned Ujjain Mahakaleshwar and Omkareshwar pilgrimage cab tour from Indore',
    must: /ujjain|mahakal|mahakaleshwar|omkareshwar|darshan|temple|tour|pilgrimage/i,
  },
  'Maheshwar & Mandu Tour': {
    id: 'chip_maheshwar_mandu',
    text: 'comfortable sightseeing tour package covering Maheshwar and Mandu with local guidance',
    must: /maheshwar|mandu|tour|sightseeing|heritage|fort|trip/i,
  },
  'Airport Transfers (24x7)': {
    id: 'chip_airport',
    text: 'punctual 24-hour airport pickup and drop service without any waiting',
    must: /airport|flight|pickup|pick up|drop|transfer|24|on time|punctual/i,
  },
  'Outstation Trips': {
    id: 'chip_outstation',
    text: 'safe, comfortable outstation trips across Madhya Pradesh and India',
    must: /outstation|highway|long trip|journey|trip|india|travel|drive/i,
  },
  'Indore Local Taxi': {
    id: 'chip_local',
    text: 'convenient local city travel and sightseeing cab service in Indore',
    must: /local|city|indore|sightseeing|ride|cab|taxi/i,
  },
  'Sedans, SUVs & Tempo Traveller': {
    id: 'chip_fleet',
    text: 'clean, well-maintained AC sedans, SUVs, Tempo Travellers and buses for any group size',
    must: /car|cab|sedan|suv|tempo|traveller|traveler|bus|vehicle|fleet|clean|ac/i,
  },
  'Safe Driving (25+ Yrs)': {
    id: 'chip_safe_driving',
    text: 'calm, safe driving and personal care by an owner-cum-driver with 25 years of experience',
    must: /gaurav|owner|driver|25|years|experience|safe|safety|driving|calm|trust/i,
  },
  'Punctual & Well-Planned': {
    id: 'chip_punctual',
    text: 'on-time pickups, reliable coordination and well-planned trip schedules',
    must: /punctual|on time|time|timely|plan|planned|schedule|reliable|smooth/i,
  },
  'Fair Pricing': {
    id: 'chip_pricing',
    text: 'honest, fair pricing with transparent billing and no hidden charges',
    must: /price|pricing|rate|rates|fare|fair|transparent|honest|reasonable|affordable|value/i,
  },
  'Indore Narayan Bagh': {
    id: 'chip_location',
    text: 'dependable 24-hour travel agency based in Narayan Bagh, Indore, Madhya Pradesh',
    must: /indore|narayan bagh|basant avenue|madhya pradesh|mp|location|agency/i,
  },
};

const ALL_TOPICS = [
  'location', 'pilgrimage_tours', 'airport_transfers', 'outstation_trips',
  'fleet_options', 'owner_driver_trust', 'local_city_travel',
  'punctuality_planning', 'fair_pricing', 'family_safety', 'repeat',
];

// Socio-Economic Class Matrix (Pilgrims, Indore families, corporate flyers & group travellers)
const PERSONAS = [
  { id: 'pilgrim_family', cls: 'middle', text: 'a family visiting Indore with elderly parents for Ujjain Mahakaleshwar and Omkareshwar darshan, deeply grateful for the calm driving and personal care' },
  { id: 'heritage_tourists', cls: 'upper', text: 'a couple or family exploring Maheshwar and Mandu from Indore who loved the clean AC cab, local route tips and well-planned itinerary, warm and clear tone' },
  { id: 'airport_flyer', cls: 'upper', text: 'a business traveller needing an early morning or late-night airport pickup/drop in Indore, crisp and appreciative of 24-hour punctuality' },
  { id: 'group_tempo', cls: 'middle', text: 'a group of relatives or friends who hired a Tempo Traveller or bus for a multi-day outstation trip, happy with spacious seating and fair pricing' },
  { id: 'local_indori', cls: 'mass', text: 'a local resident from Indore Madhya Pradesh, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'senior_traveller', cls: 'middle', text: 'an older respectful traveller who felt completely safe riding with an experienced 25-year owner-cum-driver, polite and sincere tone' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense passenger, few words, says only what mattered about clean car, safe driving and fair fare' },
  { id: 'repeat_client', cls: 'middle', text: 'a regular traveller who always calls Shri Aai Travels for Indore local rides and outstation family trips, trusting and natural tone' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like taxi, cab, AC car, driver, Ujjain, Omkareshwar, airport, safe',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the route or trip you booked (Ujjain-Omkareshwar, Maheshwar-Mandu, airport transfer, local Indore ride or outstation trip)',
  'start with how clean and comfortable the AC car or Tempo Traveller was',
  'start with how safe and smooth the driving felt with an experienced owner-cum-driver',
  'start with the punctual 24-hour pickup right on time',
  'start with how well-planned your family darshan or sightseeing trip turned out',
  'start in the middle of a thought, casually',
  'start with the honest, fair pricing and polite communication',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity: beech ka flow har review me alag rahe
const MIDDLE_FLOWS = [
  'mention how smoothly the Ujjain Mahakaleshwar, Omkareshwar, Maheshwar or Mandu itinerary was covered with helpful local timing tips',
  'highlight the spotless AC sedan, SUV or Tempo Traveller with strong cooling and comfortable seats on long highways',
  'describe how reassuring it felt travelling with an owner-cum-driver who has 25 years of safe road experience',
  'talk about the punctual early-morning or late-night 24-hour pickup and transparent fair pricing with zero hidden charges',
  'focus on how respectful, patient and caring the service was for elderly parents and family members throughout the journey',
];

const ENDINGS = [
  'end with a small heartfelt thanks to Gaurav ji and the team',
  'end by saying you would recommend Shri Aai Travels to anyone visiting Indore or Ujjain',
  'end by saying you will definitely book with them again on your next Madhya Pradesh trip',
  'end with a short plain remark about having a safe and memorable journey',
  'end with one line about it being a dependable 24-hour taxi service in Indore',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You booked a clean AC SUV for an Indore–Ujjain–Omkareshwar family darshan trip.',
  'You hired a sedan for a Maheshwar and Mandu sightseeing tour.',
  'You booked an early morning airport transfer cab in Indore.',
  'You hired a Tempo Traveller for a family outstation trip from Indore.',
  'You used their local taxi service in Indore for a full day.',
];

// 2 crisp tone samples per language (input tokens bachane ke liye concise rakha hai)
const EXAMPLES = {
  ENGLISH: [
    'Booked an AC SUV from Indore for our Ujjain and Omkareshwar darshan trip, Gaurav ji drove so calmly and guided us well on temple timings, clean car and very fair pricing.',
    'Super reliable 24-hour airport transfer and Maheshwar-Mandu sightseeing cab in Indore, punctual pickup, spotless vehicle and genuine personal care',
  ],
  HINGLISH: [
    'indore se ujjain aur omkareshwar darshan ke liye AC car book ki thi, gaadi ekdum clean thi aur gaurav ji ki safe driving ki wajah se poora trip aaram se ho gaya.',
    'airport pickup aur maheshwar mandu tour ke liye bahut reliable taxi service hai indore me, time par pickup aur fair pricing mili',
  ],
};

/* =====================================================================
   ENGINE  (Locked Core Engine — English & Hinglish)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- 60-20-20 Weighted Random Length System (2 to 8 Lines) ---- */
const LENGTHS = [
  { w: 10, lines: 2, min: 13, max: 21, rule: 'TWO lines, about 14 to 20 words' },
  { w: 10, lines: 3, min: 21, max: 31, rule: 'THREE lines, about 22 to 30 words' },
  { w: 32, lines: 4, min: 30, max: 42, rule: 'FOUR lines, about 32 to 40 words' },
  { w: 28, lines: 5, min: 40, max: 54, rule: 'FIVE lines, about 42 to 52 words' },
  { w: 9,  lines: 6, min: 50, max: 66, rule: 'SIX lines, about 52 to 64 words' },
  { w: 7,  lines: 7, min: 58, max: 78, rule: 'SEVEN lines, about 60 to 75 words' },
  { w: 4,  lines: 8, min: 66, max: 90, rule: 'EIGHT lines, about 68 to 86 words' },
];

function chooseLength(recent, minLines = 2) {
  const lastTwo = recent.map((r) => r.lines).filter(Boolean).slice(-2);
  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  const fresh = pool.filter((x) => !lastTwo.includes(x.lines));
  if (fresh.length) pool = fresh;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Customer ne jo chips chune unhe random order me shuffle karke lo
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 3);
  return shuffle(valid).map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = SEO_KEYWORDS.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : SEO_KEYWORDS);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'gaadi', 'safar', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'shri', 'aai', 'travels', 'car', 'taxi', 'rental', 'services', 'indore', 'narayan',
  'bagh', 'madhya', 'pradesh', 'cab', 'service', 'tour', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 50-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true; // Strict 36% similarity limit across last 120 reviews
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35; // 5 minute me 35 requests allowed
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (English & Hinglish) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || '').slice(0, 120);
  const category = String(body.category || '').slice(0, 200);
  const description = String(body.description || '').slice(0, 600);
  const city = String(body.city || '').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const hasTripChip = chips.some((c) =>
    ['chip_ujjain_omkareshwar', 'chip_maheshwar_mandu', 'chip_airport', 'chip_outstation', 'chip_local', 'chip_fleet'].includes(c.id)
  );
  const picked = !hasTripChip && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const minLines = chips.length >= 3 ? 4 : 2;
  const length = chooseLength(recent, minLines);
  const persona = choosePersona(recent);

  const primaryTopic = chips.length
    ? { id: chips[0].id, text: chips[0].text, must: chips[0].must }
    : chooseTopic(recent);
  const extraChips = chips.slice(1);

  let bonusTopic = null;
  if (!extraChips.length && length.lines >= 4 && chance(0.65)) {
    const candidate = chooseTopic([...recent, { topic: primaryTopic.id }]);
    if (candidate.id !== primaryTopic.id) bonusTopic = candidate;
  }

  const opener = chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real travellers typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = length.lines >= 3 && chance(0.5) ? pick(BUYER_LINES) + ' ' : '';

  const mentionName = length.lines >= 3 && chance(0.42);
  const mentionOwner = length.lines >= 3 && (primaryTopic.id === 'owner_driver_trust' ? chance(0.65) : chance(0.32));
  const ownerLabel = chance(0.6) ? 'Gaurav ji' : OWNER_NAME;
  const useEmoji = chance(0.08);

  const seo = chooseKeyword(recent);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like an Indore / Indian traveller on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Travel/cab/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You booked this ${SHOP_WORD} for ${PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- Main topic: ${primaryTopic.text}.
${extraChips.length ? `- ALSO cover these selected points: ${extraChips.map((c) => c.text).join('; ')}.` : bonusTopic ? `- Also weave in a short natural mention of ${bonusTopic.text}.` : '- Keep it focused on the main topic.'}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : ''}
- Length: ${length.rule}. Stay strictly inside this word count.
- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.
${mentionName ? `- Mention "Shri Aai Travels" once naturally.` : '- Do not repeat the full agency name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionOwner ? `- Mention "${ownerLabel}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human traveller praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- No fake facts: no other travel agency or cab app names, no exact rupee fare or per-km amounts, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 5) {
      review = trimToLimit(review, length.max + 3, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxAllowed = length.max + (strict ? 8 : 16);
    const minAllowed = Math.floor(length.min * (strict ? 0.72 : 0.60));

    if (words > maxAllowed) return { ok: false, error: 'Review too long.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
