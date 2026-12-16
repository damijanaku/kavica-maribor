/* ------------------------------------------------------------------
   Kavica — sample data for Maribor's coffee scene
   Prices are illustrative community-style sample data (in EUR cents
   at their base), and every series spans the last 24 months.
   Photography: aesthetic stock images via Pexels (free to use);
   they are illustrative and do not necessarily show each café.
------------------------------------------------------------------- */

const photo = (name) => `${import.meta.env.BASE_URL}photos/${name}`

export const DRINKS = [
  { id: 'espresso', name: 'Espresso', note: 'tiny & mighty' },
  { id: 'macchiato', name: 'Macchiato', note: 'a little cloud' },
  { id: 'cappuccino', name: 'Cappuccino', note: 'the crowd favourite' },
  { id: 'latte', name: 'Latte', note: 'big cosy energy' },
  { id: 'flatwhite', name: 'Flat white', note: 'silky & smooth' },
  { id: 'matcha', name: 'Matcha latte', note: 'green & dreamy' },
]

export const CATEGORIES = [
  { id: 'all', label: 'All spots' },
  { id: 'matcha', label: 'Matcha' },
  { id: 'specialty', label: 'Specialty' },
  { id: 'cosy', label: 'Cosy' },
  { id: 'classic', label: 'Classic' },
  { id: 'brunch', label: 'Brunch & cake' },
]

export const SORTS = [
  { id: 'curated', label: 'Our edit' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'rating', label: 'Top rated' },
  { id: 'name', label: 'Name A–Z' },
]

export const CAFES = [
  {
    id: 'rooster',
    image: photo('rooster.jpg'),
    imagePosition: '55% 50%',
    name: 'Rooster Coffee',
    neighborhood: 'Center',
    address: 'Gosposka ulica 21',
    rating: 4.8,
    hours: 'Mon–Sat · 8:00–19:00',
    categories: ['specialty'],
    tags: ['Specialty', 'Roasted on site'],
    blurb:
      'Maribor’s own micro-roastery, pouring bright seasonal beans just off Gosposka. The flat white is a local ritual.',
    cover: '#F6D2D8',
    accent: '#B43C57',
    soft: '#FCEBED',
    rates: { espresso: 0.0042, macchiato: 0.004, cappuccino: 0.0044, latte: 0.0046, flatwhite: 0.0045, matcha: 0.005 },
    prices: { espresso: 220, macchiato: 260, cappuccino: 310, latte: 350, flatwhite: 330, matcha: 420 },
  },
  {
    id: 'nana',
    image: photo('nana.jpg'),
    imagePosition: '50% 62%',
    name: 'Nana, bistro & kavarna',
    neighborhood: 'Center',
    address: 'Glavni trg 16',
    rating: 4.5,
    hours: 'Daily · 8:00–20:00',
    categories: ['brunch', 'cosy', 'matcha'],
    tags: ['Brunch', 'Homemade cakes'],
    blurb:
      'A sunny main-square table for slow mornings, fluffy pancakes and a very dependable cappuccino.',
    cover: '#F9DFC9',
    accent: '#B7653C',
    soft: '#FDF1E6',
    rates: { espresso: 0.0046, macchiato: 0.0044, cappuccino: 0.0048, latte: 0.0047, flatwhite: 0.0045, matcha: 0.0052 },
    prices: { espresso: 190, macchiato: 230, cappuccino: 270, latte: 310, flatwhite: 290, matcha: 380 },
  },
  {
    id: 'astoria',
    image: photo('astoria.jpg'),
    imagePosition: '58% 50%',
    name: 'Kavarna Astoria',
    neighborhood: 'Center',
    address: 'Gosposka ulica 14',
    rating: 4.4,
    hours: 'Daily · 7:30–22:00',
    categories: ['classic'],
    tags: ['Classic', 'Street terrace'],
    blurb:
      'Old-world marble, neatly folded newspapers and the friendliest espresso in town. A Maribor institution.',
    cover: '#E7E4D2',
    accent: '#69714E',
    soft: '#F4F3E9',
    rates: { espresso: 0.0034, macchiato: 0.0035, cappuccino: 0.0038, latte: 0.0036, flatwhite: 0.0035, matcha: 0.0042 },
    prices: { espresso: 180, macchiato: 210, cappuccino: 250, latte: 280, flatwhite: 260, matcha: 300 },
  },
  {
    id: 'hikofi',
    image: photo('hikofi.jpg'),
    imagePosition: '50% 55%',
    name: 'HI KO FI',
    neighborhood: 'Center',
    address: 'Tyrševa ulica 13',
    rating: 4.9,
    hours: 'Mon–Sat · 8:00–18:00',
    categories: ['specialty'],
    tags: ['Specialty', 'Cult following'],
    blurb:
      'Tiny, design-forward and seriously good. Come for the pistachio latte, stay for the playlist.',
    cover: '#E4D8F3',
    accent: '#765596',
    soft: '#F3EDFB',
    rates: { espresso: 0.005, macchiato: 0.0048, cappuccino: 0.0052, latte: 0.0054, flatwhite: 0.005, matcha: 0.0056 },
    prices: { espresso: 230, macchiato: 280, cappuccino: 320, latte: 360, flatwhite: 340, matcha: 430 },
  },
  {
    id: 'moja',
    image: photo('moja.jpg'),
    imagePosition: '50% 55%',
    name: 'Moja kavarna',
    neighborhood: 'Center',
    address: 'Partizanska cesta 1',
    rating: 4.6,
    hours: 'Mon–Fri · 7:00–22:00',
    categories: ['cosy', 'brunch'],
    tags: ['Cosy', 'Student friendly'],
    blurb:
      'Like coffee at a friend’s flat — mismatched cups, warm lighting and slices of cake that never last long.',
    cover: '#FAE8BE',
    accent: '#A37830',
    soft: '#FDF6E2',
    rates: { espresso: 0.0038, macchiato: 0.0036, cappuccino: 0.004, latte: 0.0039, flatwhite: 0.0038, matcha: 0.0045 },
    prices: { espresso: 190, macchiato: 220, cappuccino: 260, latte: 295, flatwhite: 275, matcha: 330 },
  },
  {
    id: 'macchiato',
    image: photo('macchiato.jpg'),
    imagePosition: '58% 52%',
    name: 'Kavarna Macchiato',
    neighborhood: 'Center',
    address: 'Cankarjeva ulica 6',
    rating: 4.3,
    hours: 'Daily · 7:30–23:00',
    categories: ['classic', 'cosy'],
    tags: ['Late hours', 'People watching'],
    blurb:
      'A people-watching perch with quick service, proper macchiatos and a soft spot for long chats.',
    cover: '#F4CDD6',
    accent: '#AE4863',
    soft: '#FAE8EC',
    rates: { espresso: 0.0032, macchiato: 0.0036, cappuccino: 0.0037, latte: 0.0034, flatwhite: 0.0035, matcha: 0.004 },
    prices: { espresso: 180, macchiato: 210, cappuccino: 260, latte: 290, flatwhite: 270, matcha: 310 },
  },
  {
    id: 'vetrinjc',
    image: photo('vetrinjc.jpg'),
    imagePosition: '50% 55%',
    name: 'Vetrinjc BarCoda',
    neighborhood: 'Center',
    address: 'Vetrinjska ulica 30',
    rating: 4.7,
    hours: 'Tue–Sun · 9:00–23:00',
    categories: ['cosy', 'classic'],
    tags: ['Culture hub', 'Garden'],
    blurb:
      'Part café, part cultural living room. Order a latte, sink into the leafy courtyard and stay a while.',
    cover: '#D9E4EA',
    accent: '#4D7085',
    soft: '#EEF4F7',
    rates: { espresso: 0.0041, macchiato: 0.004, cappuccino: 0.0043, latte: 0.0045, flatwhite: 0.0042, matcha: 0.0046 },
    prices: { espresso: 200, macchiato: 240, cappuccino: 280, latte: 320, flatwhite: 300, matcha: 350 },
  },
  {
    id: 'pohorska',
    image: photo('pohorska.jpg'),
    imagePosition: '55% 55%',
    name: 'Pohorska kavarna',
    neighborhood: 'Radvanje',
    address: 'Radvanjska cesta 109',
    rating: 4.6,
    hours: 'Daily · 8:00–21:00',
    categories: ['brunch', 'classic'],
    tags: ['Homemade cake', 'Family-run'],
    blurb:
      'A Pohorje foothills classic since 1996, loved for generous slices of gibanica and a proper, creamy cappuccino.',
    cover: '#F0D1DB',
    accent: '#98415B',
    soft: '#FAE8ED',
    rates: { espresso: 0.0039, macchiato: 0.0038, cappuccino: 0.0041, latte: 0.004, flatwhite: 0.0039, matcha: 0.0044 },
    prices: { espresso: 200, macchiato: 240, cappuccino: 290, latte: 320, flatwhite: 300, matcha: 340 },
  },
  {
    id: 'petelin',
    image: photo('petelin.jpg'),
    imagePosition: '50% 55%',
    name: 'Petelin – Rooster Lent',
    neighborhood: 'Lent',
    address: 'Dravska ulica 6',
    rating: 4.6,
    hours: 'Daily · 8:00–19:00',
    categories: ['specialty', 'cosy'],
    tags: ['Specialty', 'Riverside'],
    blurb:
      'Rooster’s laid-back little sibling by the Drava. Same lovely beans, river breeze included.',
    cover: '#DDE7D2',
    accent: '#5F7A4D',
    soft: '#F0F5E9',
    rates: { espresso: 0.0044, macchiato: 0.0042, cappuccino: 0.0046, latte: 0.0044, flatwhite: 0.0043, matcha: 0.0048 },
    prices: { espresso: 210, macchiato: 250, cappuccino: 290, latte: 330, flatwhite: 310, matcha: 370 },
  },
  {
    id: 'mk',
    image: photo('mk.jpg'),
    imagePosition: '50% 55%',
    name: 'M&K Matcha Kava',
    neighborhood: 'Center',
    address: 'Gosposka ulica 24',
    rating: 4.7,
    hours: 'Mon–Fri · 7:30–18:00',
    categories: ['matcha'],
    tags: ['Matcha bar', 'Oat milk'],
    blurb:
      'Maribor’s little matcha bar on Gosposka — silky ceremonial matcha, oat milk and pastel-green everything.',
    cover: '#D9E9D5',
    accent: '#4F7A58',
    soft: '#EEF6EA',
    rates: { espresso: 0.0048, macchiato: 0.0046, cappuccino: 0.005, latte: 0.0048, flatwhite: 0.0047, matcha: 0.005 },
    prices: { espresso: 230, macchiato: 260, cappuccino: 300, latte: 350, flatwhite: 330, matcha: 380 },
  },
  {
    id: 'tetafrida',
    image: photo('tetafrida.jpg'),
    imagePosition: '50% 55%',
    name: 'Teta Frida',
    neighborhood: 'Europark',
    address: 'Pobreška cesta 18',
    rating: 4.5,
    hours: 'Daily · 9:00–21:00',
    categories: ['matcha', 'brunch'],
    tags: ['Strawberry matcha', 'Chocolate'],
    blurb:
      'A pastel confectionery counter known for strawberry matcha, UBE lattes and very pretty chocolate.',
    cover: '#F8D9E4',
    accent: '#B14D77',
    soft: '#FCECF2',
    rates: { espresso: 0.0045, macchiato: 0.0044, cappuccino: 0.0047, latte: 0.0046, flatwhite: 0.0045, matcha: 0.0053 },
    prices: { espresso: 220, macchiato: 250, cappuccino: 290, latte: 340, flatwhite: 320, matcha: 460 },
  },
]

/* ---------- helpers ---------- */

const round2 = (n) => Math.round(n * 100) / 100

export const formatEUR = (value) => `€${Number(value).toFixed(2)}`

export const formatPct = (value) => `${value > 0 ? '+' : ''}${value.toFixed(1)}%`

export const TODAY = new Date()

/** The last 24 months, oldest → newest, where the last month is the current one. */
export const MONTHS = Array.from({ length: 24 }, (_, i) => {
  const d = new Date(TODAY.getFullYear(), TODAY.getMonth() - (23 - i), 1)
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  return {
    key,
    label: d.toLocaleString('en-GB', { month: 'short' }),
    full: d.toLocaleString('en-GB', { month: 'long', year: 'numeric' }),
    year: d.getFullYear(),
    shortYear: String(d.getFullYear()).slice(2),
    monthIndex: d.getMonth(),
  }
})

export const MIN_DATE = `${MONTHS[0].key}-01`

export function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const TODAY_ISO = toISODate(TODAY)

/* ---------- deterministic base history ---------- */

function makeRng(seedText) {
  let seed = 2166136261
  for (let i = 0; i < seedText.length; i++) {
    seed ^= seedText.charCodeAt(i)
    seed = Math.imul(seed, 16777619)
  }
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

/**
 * Build a gently rising 24-month series (in cents) ending at `currentCents`.
 * Values sit on 5-cent steps, like real menu prices usually do.
 */
function buildSeries(currentCents, monthlyRate, seedText) {
  const rng = makeRng(seedText)
  const values = []
  for (let i = 0; i < MONTHS.length; i++) {
    const monthsAgo = MONTHS.length - 1 - i
    const wobble = 1 + (rng() - 0.5) * 0.006
    const raw = (currentCents / Math.pow(1 + monthlyRate, monthsAgo)) * wobble
    let step = Math.round(raw / 5) * 5
    if (i > 0) step = Math.max(step, values[i - 1])
    values.push(step)
  }
  values[values.length - 1] = currentCents
  for (let i = values.length - 2; i >= 0; i--) {
    if (values[i] > values[i + 1]) values[i] = values[i + 1]
  }
  return values
}

export const BASE_SERIES = Object.fromEntries(
  CAFES.map((cafe) => [
    cafe.id,
    Object.fromEntries(
      DRINKS.map((drink) => [
        drink.id,
        buildSeries(cafe.prices[drink.id], cafe.rates[drink.id], `${cafe.id}-${drink.id}`),
      ]),
    ),
  ]),
)

/* ---------- photo helpers ---------- */

export const DEFAULT_CAFE_IMAGE = photo('hero-cup.jpg')

/** Friendly fallback artwork for community-added cafés without an upload. */
export const FALLBACK_CAFE_IMAGES = {
  specialty: photo('hikofi.jpg'),
  cosy: photo('moja.jpg'),
  classic: photo('astoria.jpg'),
  brunch: photo('nana.jpg'),
  matcha: photo('mk.jpg'),
}

export function cafeImage(cafe) {
  if (cafe?.image) return cafe.image
  return FALLBACK_CAFE_IMAGES[cafe?.categories?.[0]] || DEFAULT_CAFE_IMAGE
}

/* ---------- live series helpers ---------- */

/**
 * Built-in cafés have a gently rising 24-month sample history. Cafés added
 * by the community start as a flat line at today’s menu price — every price
 * they log from now on becomes a real point in their story.
 */
export function baseSeriesFor(cafe, drinkId) {
  const cafeId = cafe?.id
  if (cafe && !cafe.isCustom && BASE_SERIES[cafeId]?.[drinkId]) {
    return BASE_SERIES[cafeId][drinkId]
  }
  const cents = Math.round(Number(cafe?.prices?.[drinkId] ?? 0))
  return Array(MONTHS.length).fill(cents)
}

/**
 * Returns [{ ...month, value, base, isObserved }] for one café + drink.
 * Community observations for a month replace that month's base value.
 * Accepts a café object (preferred) or a café id string.
 */
export function seriesFor(cafeOrId, drinkId, observations = [], cafes = CAFES) {
  const cafe =
    typeof cafeOrId === 'string'
      ? cafes.find((c) => c.id === cafeOrId) ?? CAFES.find((c) => c.id === cafeOrId)
      : cafeOrId
  const cafeId = cafe?.id ?? cafeOrId
  const base = baseSeriesFor(cafe ?? { id: cafeId }, drinkId)
  const byMonth = new Map()
  for (const obs of observations) {
    if (obs.cafeId !== cafeId || obs.drinkId !== drinkId) continue
    const key = String(obs.date).slice(0, 7)
    if (!byMonth.has(key)) byMonth.set(key, [])
    byMonth.get(key).push(Number(obs.price))
  }
  return MONTHS.map((month, i) => {
    const baseValue = (base[i] ?? 0) / 100
    const observed = byMonth.get(month.key)
    const isObserved = Boolean(observed && observed.length)
    const value = isObserved
      ? observed.reduce((sum, n) => sum + n, 0) / observed.length
      : baseValue
    return { ...month, value: round2(value), base: round2(baseValue), isObserved }
  })
}

/** Latest known price (this month) for a café + drink. */
export function currentPrice(cafeOrId, drinkId, observations = [], cafes = CAFES) {
  const series = seriesFor(cafeOrId, drinkId, observations, cafes)
  return series[series.length - 1].value
}

/** Change between the latest point and `monthsBack` months earlier. */
export function changeOver(series, monthsBack = 3) {
  const last = series[series.length - 1].value
  const idx = Math.max(0, series.length - 1 - monthsBack)
  const prev = series[idx].value
  if (!prev) return { pct: 0, abs: 0 }
  return { pct: ((last - prev) / prev) * 100, abs: round2(last - prev) }
}

/** Average index across every tracked café for a drink. */
export function indexSeries(drinkId, observations = [], cafes = CAFES) {
  const all = cafes.map((cafe) => seriesFor(cafe, drinkId, observations, cafes))
  return MONTHS.map((month, i) => {
    const avg = all.reduce((sum, series) => sum + series[i].value, 0) / all.length
    return { ...month, value: round2(avg) }
  })
}

/* ---------- community feed seed ---------- */

export function daysAgoISO(days, hour = 10, minute = 15) {
  const d = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - days, hour, minute, 0)
  return d.toISOString()
}

export const SEED_REPORTS = [
  {
    id: 'seed-1',
    author: 'Ana',
    cafeId: 'nana',
    drinkId: 'cappuccino',
    price: 2.7,
    date: toISODate(new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - 1)),
    note: 'Sunday brunch cappuccino, still the same price.',
    submittedAt: daysAgoISO(1, 10, 42),
  },
  {
    id: 'seed-2',
    author: 'Maja',
    cafeId: 'hikofi',
    drinkId: 'flatwhite',
    price: 3.4,
    date: toISODate(new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - 2)),
    note: 'Oat milk included. Delicious as always.',
    submittedAt: daysAgoISO(2, 16, 5),
  },
  {
    id: 'seed-3',
    author: 'Luka',
    cafeId: 'astoria',
    drinkId: 'espresso',
    price: 1.8,
    date: toISODate(new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - 3)),
    note: '',
    submittedAt: daysAgoISO(3, 9, 20),
  },
  {
    id: 'seed-4',
    author: 'Zala',
    cafeId: 'petelin',
    drinkId: 'latte',
    price: 3.3,
    date: toISODate(new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - 4)),
    note: 'Sunny terrace by the Drava.',
    submittedAt: daysAgoISO(4, 12, 10),
  },
  {
    id: 'seed-5',
    author: 'Jure',
    cafeId: 'rooster',
    drinkId: 'cappuccino',
    price: 3.1,
    date: toISODate(new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - 6)),
    note: '',
    submittedAt: daysAgoISO(6, 11, 30),
  },
]

export function relativeTime(iso) {
  const then = new Date(iso)
  if (Number.isNaN(then.getTime())) return ''
  const diffMs = Date.now() - then.getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  return then.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}
