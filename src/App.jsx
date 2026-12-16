import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  Coffee,
  Heart,
  Minus,
  PiggyBank,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Store,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react'
import HeroVisual from './components/HeroVisual.jsx'
import PriceChart from './components/PriceChart.jsx'
import CafeCard from './components/CafeCard.jsx'
import CafeModal from './components/CafeModal.jsx'
import AddPriceModal from './components/AddPriceModal.jsx'
import AddCafeModal from './components/AddCafeModal.jsx'
import Sparkline from './components/Sparkline.jsx'
import {
  CAFES,
  CATEGORIES,
  DRINKS,
  SORTS,
  SEED_REPORTS,
  changeOver,
  currentPrice,
  formatEUR,
  formatPct,
  indexSeries,
  relativeTime,
  seriesFor,
} from './data.js'

const INDEX_RANGES = [
  { id: '6M', label: '6M', months: 6, caption: 'past 6 mo' },
  { id: '1Y', label: '1Y', months: 12, caption: 'past year' },
  { id: '2Y', label: '2Y', months: 24, caption: 'past 2 yrs' },
]

const STORAGE = {
  observations: 'kavica:observations:v1',
  favorites: 'kavica:favorites:v1',
  reports: 'kavica:reports:v1',
  customCafes: 'kavica:custom-cafes:v1',
}

const MATCHA_PALETTE = { cover: '#D9E9D5', accent: '#4F7A58', soft: '#EEF6EA' }

const CUSTOM_PALETTES = [
  MATCHA_PALETTE,
  { cover: '#F6D2D8', accent: '#B43C57', soft: '#FCEBED' },
  { cover: '#F9DFC9', accent: '#B7653C', soft: '#FDF1E6' },
  { cover: '#E7E4D2', accent: '#69714E', soft: '#F4F3E9' },
  { cover: '#E4D8F3', accent: '#765596', soft: '#F3EDFB' },
  { cover: '#FAE8BE', accent: '#A37830', soft: '#FDF6E2' },
  { cover: '#D9E4EA', accent: '#4D7085', soft: '#EEF4F7' },
]

function loadStored(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function saveStored(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* private mode or full storage — the app still works for this session */
  }
}

const AVATAR_TONES = [
  { bg: '#F8D2DA', fg: '#A63754' },
  { bg: '#FBE4C9', fg: '#A86235' },
  { bg: '#E6DDF5', fg: '#6E4E91' },
  { bg: '#DBE8D2', fg: '#587347' },
  { bg: '#F9E9BC', fg: '#99702A' },
]

function avatarTone(name = '') {
  let hash = 2166136261
  for (let i = 0; i < name.length; i++) {
    hash ^= name.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507) >>> 0
  return AVATAR_TONES[(hash >>> 8) % AVATAR_TONES.length]
}

function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '♡'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function LogoMark() {
  return (
    <span className="logo-mark" aria-hidden="true">
      <svg viewBox="0 0 44 44">
        <path
          d="M11 18h20v9.5A8.5 8.5 0 0 1 22.5 36h-3A8.5 8.5 0 0 1 11 27.5V18Z"
          fill="#FFF9F5"
        />
        <path
          d="M31 20h3.2a4.6 4.6 0 0 1 0 9.2H31"
          fill="none"
          stroke="#FFF9F5"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M21.5 24.4c-2.2-2.4-5.6-.9-5.1 1.7.4 2.2 3.5 3.8 5.1 5.1 1.6-1.3 4.7-2.9 5.1-5.1.5-2.6-2.9-4.1-5.1-1.7Z"
          fill="#D94F70"
        />
        <path
          d="M17 12.5c-2-2.6 1.6-3.8-.4-6.5M24 12.5c-2-2.6 1.6-3.8-.4-6.5"
          fill="none"
          stroke="#FFF9F5"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>
    </span>
  )
}

export default function App() {
  const [observations, setObservations] = useState(() => loadStored(STORAGE.observations, []))
  const [favorites, setFavorites] = useState(() => loadStored(STORAGE.favorites, []))
  const [reports, setReports] = useState(() => loadStored(STORAGE.reports, SEED_REPORTS))
  const [customCafes, setCustomCafes] = useState(() => {
    const stored = loadStored(STORAGE.customCafes, [])
    if (!Array.isArray(stored)) return []
    // Older saved cafés predate matcha — give them a friendly default price.
    return stored.map((cafe) => ({
      ...cafe,
      prices: { matcha: 330, ...(cafe.prices || {}) },
    }))
  })

  const [drinkId, setDrinkId] = useState('cappuccino')
  const isMatcha = drinkId === 'matcha'
  const [indexRangeId, setIndexRangeId] = useState('1Y')

  const [selectedCafeId, setSelectedCafeId] = useState(null)
  const [addModal, setAddModal] = useState(null)
  const [addCafeOpen, setAddCafeOpen] = useState(false)
  const [highlightCafeId, setHighlightCafeId] = useState(null)
  const [toast, setToast] = useState(null)

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('curated')
  const [favOnly, setFavOnly] = useState(false)

  useEffect(() => saveStored(STORAGE.observations, observations), [observations])
  useEffect(() => saveStored(STORAGE.favorites, favorites), [favorites])
  useEffect(() => saveStored(STORAGE.reports, reports), [reports])
  useEffect(() => saveStored(STORAGE.customCafes, customCafes), [customCafes])

  const cafes = useMemo(() => [...customCafes].reverse().concat(CAFES), [customCafes])

  // Selecting matcha shifts the whole interface into a light pink + green mood.
  useEffect(() => {
    document.documentElement.dataset.theme = isMatcha ? 'matcha' : 'rose'
    return () => {
      delete document.documentElement.dataset.theme
    }
  }, [isMatcha])

  useEffect(() => {
    if (!highlightCafeId) return undefined
    const timer = window.setTimeout(() => setHighlightCafeId(null), 5200)
    return () => window.clearTimeout(timer)
  }, [highlightCafeId])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 4800)
    return () => window.clearTimeout(timer)
  }, [toast])

  const notify = useCallback((message) => {
    setToast({ id: Date.now(), message })
  }, [])

  /* ---------- hero + stats snapshot (cappuccino, or matcha in matcha mode) ---------- */
  const heroDrinkId = isMatcha ? 'matcha' : 'cappuccino'
  const capIndex = useMemo(
    () => indexSeries(heroDrinkId, observations, cafes),
    [heroDrinkId, observations, cafes],
  )
  const capLatest = capIndex[capIndex.length - 1].value
  const capChange = changeOver(capIndex, 12)
  const capSpark = useMemo(() => capIndex.slice(-12).map((p) => p.value), [capIndex])

  const cheapestHero = useMemo(() => {
    const rows = cafes.map((cafe) => ({
      name: cafe.name,
      price: currentPrice(cafe, heroDrinkId, observations, cafes),
    }))
    rows.sort((a, b) => a.price - b.price)
    return rows[0]
  }, [cafes, heroDrinkId, observations])

  /* ---------- price board ---------- */
  const drink = DRINKS.find((d) => d.id === drinkId) ?? DRINKS[2]
  const indexData = useMemo(
    () => indexSeries(drinkId, observations, cafes),
    [drinkId, observations, cafes],
  )
  const indexRange = INDEX_RANGES.find((r) => r.id === indexRangeId) ?? INDEX_RANGES[1]
  const chartIndex = useMemo(
    () => indexData.slice(-indexRange.months),
    [indexData, indexRange.months],
  )
  const latestIndex = indexData[indexData.length - 1].value
  const indexChange = changeOver(indexData, indexRange.months - 1)
  const indexTrendClass =
    indexChange.pct > 0.05 ? 'is-up' : indexChange.pct < -0.05 ? 'is-down' : 'is-flat'
  const IndexTrendIcon =
    indexChange.pct > 0.05 ? TrendingUp : indexChange.pct < -0.05 ? TrendingDown : Minus

  const pulseLow = chartIndex.reduce((a, b) => (b.value < a.value ? b : a), chartIndex[0])
  const pulseHigh = chartIndex.reduce((a, b) => (b.value >= a.value ? b : a), chartIndex[0])

  /* ---------- café rows (cards + ranking) ---------- */
  const cafeRows = useMemo(
    () =>
      cafes.map((cafe) => {
        const series = seriesFor(cafe, drinkId, observations, cafes)
        const price = series[series.length - 1].value
        const changePct = changeOver(series, 3).pct
        const sparkValues = series.slice(-12).map((p) => p.value)
        return { cafe, series, price, changePct, sparkValues }
      }),
    [cafes, drinkId, observations],
  )

  const ranked = useMemo(
    () => [...cafeRows].sort((a, b) => a.price - b.price || a.cafe.name.localeCompare(b.cafe.name)),
    [cafeRows],
  )
  const rankMin = ranked[0]?.price ?? 0
  const rankMax = ranked[ranked.length - 1]?.price ?? 0
  const priceGap = rankMax - rankMin

  /* ---------- filters ---------- */
  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const rows = cafeRows.filter(({ cafe }) => {
      const haystack = `${cafe.name} ${cafe.neighborhood} ${cafe.address} ${cafe.tags.join(' ')} ${cafe.blurb}`.toLowerCase()
      const matchesQuery = !q || haystack.includes(q)
      const matchesCategory = category === 'all' || cafe.categories.includes(category)
      const matchesFav = !favOnly || favorites.includes(cafe.id)
      return matchesQuery && matchesCategory && matchesFav
    })

    const sorted = [...rows]
    switch (sort) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price || a.cafe.name.localeCompare(b.cafe.name))
        break
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price || a.cafe.name.localeCompare(b.cafe.name))
        break
      case 'rating':
        sorted.sort(
          (a, b) =>
            (b.cafe.rating ?? 0) - (a.cafe.rating ?? 0) ||
            a.cafe.name.localeCompare(b.cafe.name),
        )
        break
      case 'name':
        sorted.sort((a, b) => a.cafe.name.localeCompare(b.cafe.name))
        break
      default:
        break
    }
    return sorted
  }, [cafeRows, query, category, favOnly, favorites, sort])

  const filtersActive = Boolean(query.trim()) || category !== 'all' || favOnly || sort !== 'curated'

  const resetFilters = () => {
    setQuery('')
    setCategory('all')
    setFavOnly(false)
    setSort('curated')
  }

  /* ---------- actions ---------- */
  const toggleFavorite = useCallback(
    (cafeId) => {
      const cafe = cafes.find((c) => c.id === cafeId)
      setFavorites((prev) => {
        const exists = prev.includes(cafeId)
        if (!exists) notify(`${cafe?.name ?? 'This café'} is in your favourites now. ♡`)
        return exists ? prev.filter((id) => id !== cafeId) : [...prev, cafeId]
      })
    },
    [cafes, notify],
  )

  const openAdd = useCallback((initial = null) => {
    setSelectedCafeId(null)
    setAddCafeOpen(false)
    setAddModal({ initial, key: Date.now() })
  }, [])

  const openAddCafe = useCallback(() => {
    setSelectedCafeId(null)
    setAddModal(null)
    setAddCafeOpen(true)
  }, [])

  const handleAddPrice = useCallback(
    (payload) => {
      const observation = { id: `obs-${Date.now()}`, ...payload }
      const report = {
        id: `report-${Date.now()}`,
        ...payload,
        submittedAt: new Date().toISOString(),
      }
      setObservations((prev) => [...prev, observation])
      setReports((prev) => [report, ...prev].slice(0, 40))
      setDrinkId(payload.drinkId)
      setAddModal(null)
      const cafe = cafes.find((c) => c.id === payload.cafeId)
      const ordered = DRINKS.find((d) => d.id === payload.drinkId)
      notify(
        `Thank you, ${payload.author}! ${ordered?.name ?? 'Coffee'} at ${cafe?.name ?? 'the café'} is now ${formatEUR(payload.price)} on the board.`,
      )
    },
    [cafes, notify],
  )

  const handleAddCafe = useCallback(
    (payload) => {
      const palette =
        payload.category === 'matcha'
          ? MATCHA_PALETTE
          : CUSTOM_PALETTES[customCafes.length % CUSTOM_PALETTES.length]
      const newCafe = {
        id: `custom-${Date.now().toString(36)}`,
        isCustom: true,
        name: payload.name,
        neighborhood: payload.neighborhood,
        address: payload.address,
        rating: null,
        hours: payload.hours || 'Hours not added yet',
        categories: [payload.category],
        tags: [CATEGORIES.find((cat) => cat.id === payload.category)?.label ?? 'Café', 'New find'],
        blurb:
          payload.blurb ||
          `A fresh find in ${payload.neighborhood} — be among the first to log a price at ${payload.name}.`,
        image: payload.photo || '',
        imagePosition: '50% 50%',
        cover: palette.cover,
        accent: palette.accent,
        soft: palette.soft,
        prices: payload.prices,
        createdAt: new Date().toISOString(),
      }
      setCustomCafes((prev) => [...prev, newCafe])
      setAddCafeOpen(false)
      setQuery('')
      setCategory('all')
      setFavOnly(false)
      setSort('curated')
      setHighlightCafeId(newCafe.id)
      notify(`Welcome to the guide, ${newCafe.name}! It’s first in the café edit. ♡`)
      window.setTimeout(() => {
        document.getElementById('cafes')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 90)
    },
    [customCafes.length, notify],
  )

  const handleRemoveCafe = useCallback(
    (cafeId) => {
      const cafe = customCafes.find((c) => c.id === cafeId)
      if (!cafe) return
      const confirmed = window.confirm(
        `Remove ${cafe.name} from Kavica? This also removes any prices logged for it on this device.`,
      )
      if (!confirmed) return
      setCustomCafes((prev) => prev.filter((c) => c.id !== cafeId))
      setObservations((prev) => prev.filter((obs) => obs.cafeId !== cafeId))
      setReports((prev) => prev.filter((report) => report.cafeId !== cafeId))
      setFavorites((prev) => prev.filter((id) => id !== cafeId))
      setHighlightCafeId((prev) => (prev === cafeId ? null : prev))
      setSelectedCafeId(null)
      notify(`${cafe.name} was removed from your guide.`)
    },
    [customCafes, notify],
  )

  const selectedCafe = cafes.find((c) => c.id === selectedCafeId) ?? null

  /* ---------- hero snapshot ---------- */
  const year = new Date().getFullYear()

  return (
    <div className="app">
      {/* ============================== NAV ============================== */}
      <header className="site-header">
        <nav className="container nav" aria-label="Main navigation">
          <a href="#top" className="logo">
            <LogoMark />
            <span className="logo-word">kavica</span>
            <span className="logo-tag">Maribor</span>
          </a>
          <div className="nav-links">
            <a href="#pulse">Price board</a>
            <a href="#cafes">Cafés</a>
            <a href="#community">Community</a>
          </div>
          <div className="nav-actions">
            <button type="button" className="btn btn-primary btn-small" onClick={() => openAdd()}>
              <Plus size={16} strokeWidth={2.7} />
              <span>Add a price</span>
            </button>
          </div>
        </nav>
      </header>

      <main id="top">
        {/* ============================== HERO ============================== */}
        <section className="hero">
          <span className="hero-doodle doodle-1" aria-hidden="true">
            ✿
          </span>
          <span className="hero-doodle doodle-2" aria-hidden="true">
            ♡
          </span>
          <span className="hero-doodle doodle-3" aria-hidden="true">
            ✦
          </span>
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="eyebrow reveal reveal-1">
                <span className="eyebrow-icon">
                  <Sparkles size={14} strokeWidth={2.3} />
                </span>
                Maribor’s cosiest coffee price diary
                <span className="eyebrow-heart">♡</span>
              </span>
              <h1 className="reveal reveal-2">
                Good coffee,
                <span className="hl-wrap">
                  <em>honest prices.</em>
                  <svg
                    className="hl-underline"
                    viewBox="0 0 340 20"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 13c58-8 128-11 195-8 48 2 92 6 136 3"
                      fill="none"
                      stroke="#F2A5B5"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>
              <p className="hero-lead reveal reveal-3">
                From a quick espresso on Gosposka to a slow oat latte by the Drava — compare
                every cup in Maribor, follow prices through time, and add the ones you spot.
              </p>
              <div className="hero-actions reveal reveal-4">
                <a href="#cafes" className="btn btn-primary btn-large">
                  <Coffee size={18} strokeWidth={2.3} />
                  Find your café
                  <ArrowRight size={17} strokeWidth={2.4} />
                </a>
                <button
                  type="button"
                  className="btn btn-ghost btn-large"
                  onClick={() => openAdd()}
                >
                  <Plus size={17} strokeWidth={2.6} />
                  Log a price
                </button>
              </div>
              <div className="hero-proof reveal reveal-5">
                <div className="avatar-stack" aria-hidden="true">
                  {['Ana', 'Maja', 'Luka', 'Zala'].map((name) => {
                    const tone = avatarTone(name)
                    return (
                      <span
                        key={name}
                        className="avatar"
                        style={{ background: tone.bg, color: tone.fg }}
                      >
                        {name[0]}
                      </span>
                    )
                  })}
                  <span className="avatar avatar-more">♡</span>
                </div>
                <p>
                  A little diary kept by Maribor’s coffee lovers.
                  <span>{cafes.length} cafés · {DRINKS.length} drinks · 24 months of trends</span>
                </p>
              </div>
            </div>

            <HeroVisual
              bestCafe={cheapestHero}
              bestLabel={isMatcha ? 'Friendliest matcha' : 'Friendliest cappuccino'}
              indexLabel={isMatcha ? 'Matcha latte index' : 'Cappuccino index'}
              indexValue={capLatest}
              indexChangePct={capChange.pct}
              sparkValues={capSpark}
              accentColor={isMatcha ? '#4F6F57' : '#D94F70'}
              isMatcha={isMatcha}
            />
          </div>
        </section>

        {/* ============================== STATS ============================== */}
        <section className="container stats-wrap" aria-label="Maribor coffee snapshot">
          <div className="stats-card">
            <div className="stat">
              <span className="stat-icon stat-icon-rose">
                <Coffee size={20} strokeWidth={2.2} />
              </span>
              <div>
                <span className="stat-label">Cafés in the guide</span>
                <strong className="stat-value">{cafes.length}</strong>
                <span className="stat-note">from the center to Lent & Radvanje</span>
              </div>
            </div>
            <div className="stat">
              <span className="stat-icon stat-icon-peach">
                <Heart size={20} strokeWidth={2.2} />
              </span>
              <div>
                <span className="stat-label">{isMatcha ? 'Avg. matcha latte' : 'Avg. cappuccino'}</span>
                <strong className="stat-value">{formatEUR(capLatest)}</strong>
                <span className="stat-note">across every tracked café</span>
              </div>
            </div>
            <div className="stat">
              <span className="stat-icon stat-icon-butter">
                <PiggyBank size={20} strokeWidth={2.2} />
              </span>
              <div>
                <span className="stat-label">Friendliest cup</span>
                <strong className="stat-value">{formatEUR(cheapestHero.price)}</strong>
                <span className="stat-note">
                  {isMatcha ? 'matcha latte' : 'cappuccino'} at {cheapestHero.name}
                </span>
              </div>
            </div>
            <div className="stat">
              <span className="stat-icon stat-icon-lilac">
                {capChange.pct >= 0 ? (
                  <TrendingUp size={20} strokeWidth={2.2} />
                ) : (
                  <TrendingDown size={20} strokeWidth={2.2} />
                )}
              </span>
              <div>
                <span className="stat-label">12-month drift</span>
                <strong className="stat-value">{formatPct(capChange.pct)}</strong>
                <span className="stat-note">
                  {isMatcha ? 'matcha latte' : 'cappuccino'} index, year on year
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ============================== PRICE BOARD ============================== */}
        <section className="section pulse-section" id="pulse">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="section-eyebrow">
                  <span className="eyebrow-dash" />
                  The price board
                </span>
                <h2>
                  A little look at <em>your daily cup.</em>
                </h2>
              </div>
              <p className="section-lead">
                Pick your usual to see how Maribor’s cafés compare right now — then flick
                through the months and watch prices drift.
              </p>
            </div>

            <div className="pulse-toolbar">
              <span className="toolbar-label">I’m craving a…</span>
              <div className="drink-tabs" role="group" aria-label="Choose a drink">
                {DRINKS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={d.id === drinkId}
                    className={`drink-tab ${d.id === drinkId ? 'is-active' : ''}`}
                    onClick={() => setDrinkId(d.id)}
                  >
                    {d.name}
                  </button>
                ))}
              </div>
              <span className="toolbar-note">— {drink.note} ♡</span>
            </div>

            <div className="pulse-grid">
              <div className="pulse-chart-card">
                <div className="chart-head">
                  <div>
                    <div className="chart-title-row">
                      <h3>{isMatcha ? 'Maribor matcha index' : 'Maribor coffee index'}</h3>
                      <span className="chart-pill">{drink.name} average</span>
                    </div>
                    <div className="chart-big-row">
                      <strong>{formatEUR(latestIndex)}</strong>
                      <span className={`trend-pill ${indexTrendClass}`}>
                        <IndexTrendIcon size={13} strokeWidth={2.6} />
                        {formatPct(indexChange.pct)}
                        <span className="trend-context">{indexRange.caption}</span>
                      </span>
                    </div>
                  </div>
                  <div className="range-toggle" role="group" aria-label="Time range">
                    {INDEX_RANGES.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        className={r.id === indexRangeId ? 'is-active' : ''}
                        onClick={() => setIndexRangeId(r.id)}
                        aria-pressed={r.id === indexRangeId}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <PriceChart
                  data={chartIndex}
                  color={isMatcha ? '#4F8A65' : '#D94F70'}
                  gradientFrom={isMatcha ? '#9BC9A8' : '#ec8ca0'}
                  gradientTo={isMatcha ? '#3F7D5B' : '#c23a5c'}
                  axisColor={isMatcha ? '#6c8273' : '#ad8a90'}
                  gridColor={isMatcha ? '#e1ede0' : '#f1e2e2'}
                  height={292}
                  label={`Average ${drink.name.toLowerCase()} price in Maribor`}
                />

                <div className="chart-insights">
                  <div className="insight-box">
                    <span className="insight-dot insight-dot-low" />
                    <div>
                      <span>Lowest in period</span>
                      <strong>{formatEUR(pulseLow.value)}</strong>
                      <small>{pulseLow.full}</small>
                    </div>
                  </div>
                  <div className="insight-box">
                    <span className="insight-dot insight-dot-high" />
                    <div>
                      <span>Highest in period</span>
                      <strong>{formatEUR(pulseHigh.value)}</strong>
                      <small>{pulseHigh.full}</small>
                    </div>
                  </div>
                  <div className="insight-box">
                    <span className="insight-dot insight-dot-gap" />
                    <div>
                      <span>Gap between cafés</span>
                      <strong>{formatEUR(priceGap)}</strong>
                      <small>
                        {ranked[0]?.cafe.name} → {ranked[ranked.length - 1]?.cafe.name}
                      </small>
                    </div>
                  </div>
                </div>
              </div>

              <aside className="rank-card" aria-label={`${drink.name} prices ranked`}>
                <div className="rank-head">
                  <div>
                    <h3>{drink.name}, ranked</h3>
                    <span className="hand-note">from purse-friendly to pretty fancy</span>
                  </div>
                  <span className="rank-count">{ranked.length} cups</span>
                </div>
                <ol className="rank-list">
                  {ranked.map((row, index) => {
                    const ratio = rankMax > rankMin ? (row.price - rankMin) / (rankMax - rankMin) : 1
                    const barWidth = 30 + ratio * 70
                    return (
                      <li key={row.cafe.id}>
                        <button
                          type="button"
                          className="rank-row"
                          onClick={() => setSelectedCafeId(row.cafe.id)}
                        >
                          <span className={`rank-num ${index === 0 ? 'is-first' : ''}`}>
                            {index + 1}
                          </span>
                          <span className="rank-main">
                            <span className="rank-name-line">
                              <span className="rank-name">
                                {row.cafe.name}
                                {index === 0 && <em className="best-tag">best value</em>}
                              </span>
                              <strong>{formatEUR(row.price)}</strong>
                            </span>
                            <span className="rank-bar-track">
                              <span
                                className="rank-bar"
                                style={{
                                  width: `${barWidth}%`,
                                  background: `linear-gradient(90deg, ${row.cafe.cover}, ${row.cafe.accent})`,
                                }}
                              />
                            </span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ol>
                <div className="rank-foot">
                  <Heart size={13} fill="currentColor" strokeWidth={0} />
                  Tap a café to see its full price story
                </div>
              </aside>
            </div>
            <p className="board-disclaimer">
              Illustrative monthly averages across the {cafes.length} tracked cafés, in EUR.
              Community prices replace that month’s sample value as soon as they’re added.
            </p>
          </div>
        </section>

        {/* ============================== CAFÉS ============================== */}
        <section className="section cafes-section" id="cafes">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="section-eyebrow">
                  <span className="eyebrow-dash" />
                  The café edit
                </span>
                <h2>
                  Find your <em>new favourite spot.</em>
                </h2>
              </div>
              <p className="section-lead">
                From long-time favourites to fresh finds, with one very handy price list. Tap
                any card to peek at its full price story — or add a café of your own.
              </p>
            </div>

            <div className="cafes-toolbar">
              <div className="search-box">
                <Search size={18} strokeWidth={2.2} aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Search cafés, streets, vibes…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="Search cafés"
                />
                {query && (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={15} strokeWidth={2.4} />
                  </button>
                )}
              </div>

              <div className="category-chips" role="group" aria-label="Filter by vibe">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`chip ${category === cat.id ? 'is-active' : ''} ${cat.id === 'matcha' ? 'chip-matcha' : ''}`}
                    onClick={() => setCategory(cat.id)}
                    aria-pressed={category === cat.id}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="toolbar-right">
                <button
                  type="button"
                  className={`fav-filter ${favOnly ? 'is-active' : ''}`}
                  onClick={() => setFavOnly((v) => !v)}
                  aria-pressed={favOnly}
                >
                  <Heart
                    size={15}
                    strokeWidth={2.3}
                    fill={favOnly ? 'currentColor' : 'none'}
                  />
                  <span>Favourites</span>
                  {favorites.length > 0 && <span className="fav-count">{favorites.length}</span>}
                </button>
                <div className="sort-wrap">
                  <SlidersHorizontal size={15} strokeWidth={2.2} aria-hidden="true" />
                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    aria-label="Sort cafés"
                  >
                    {SORTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="button" className="add-shop-btn" onClick={openAddCafe}>
                  <Plus size={15} strokeWidth={2.7} />
                  Add a café
                </button>
              </div>
            </div>

            <div className="results-line">
              <span>
                Showing <strong>{visibleRows.length}</strong> of {cafes.length} cafés
                {filtersActive ? ' · filtered' : ''}
              </span>
              <span>
                Prices shown for <strong>{drink.name.toLowerCase()}</strong>
                <span className="results-dot">·</span>
                tap a card for its history
              </span>
            </div>

            {visibleRows.length > 0 ? (
              <div className="cafes-grid">
                {visibleRows.map((row) => (
                  <CafeCard
                    key={row.cafe.id}
                    cafe={row.cafe}
                    drink={drink}
                    price={row.price}
                    changePct={row.changePct}
                    sparkValues={row.sparkValues}
                    isFavorite={favorites.includes(row.cafe.id)}
                    isHighlighted={highlightCafeId === row.cafe.id}
                    onToggleFavorite={toggleFavorite}
                    onOpen={() => setSelectedCafeId(row.cafe.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-art" aria-hidden="true">
                  <svg viewBox="0 0 120 100">
                    <ellipse cx="60" cy="86" rx="42" ry="8" fill="#F7DDE2" />
                    <path
                      d="M30 42h50v22a22 22 0 0 1-22 22h-6a22 22 0 0 1-22-22V42Z"
                      fill="#FFF9F6"
                      stroke="#E8B6C1"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M80 48h7a10 10 0 0 1 0 20h-8"
                      fill="none"
                      stroke="#E8B6C1"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M46 32c-4-6 4-9 0-15M62 32c-4-6 4-9 0-15"
                      fill="none"
                      stroke="#E8B6C1"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="60" cy="60" r="22" fill="#FCEBED" opacity="0.85" />
                    <path
                      d="M52 60c2.5-2.4 5.5-2.4 8 0 2.5-2.4 5.5-2.4 8 0"
                      fill="none"
                      stroke="#D94F70"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <h3>No cafés match that craving.</h3>
                <p>Try another search or loosen the filters — there’s always a warm cup waiting.</p>
                <button type="button" className="btn btn-ghost" onClick={resetFilters}>
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ============================== COMMUNITY ============================== */}
        <section className="section community-section" id="community">
          <div className="container">
            <div className="community-banner">
              <span className="community-shape shape-1" aria-hidden="true" />
              <span className="community-shape shape-2" aria-hidden="true" />
              <span className="community-shape shape-3" aria-hidden="true">
                ♡
              </span>
              <div className="community-copy">
                <span className="section-eyebrow eyebrow-light">
                  <span className="eyebrow-dash" />
                  Community corner
                </span>
                <h2>
                  Keep Maribor’s coffee prices <em>honest.</em>
                </h2>
                <p>
                  Spotted a new price on the menu board — or a whole new café? Add it in seconds
                  and watch the guide grow. Every cup counts — nobody likes a surprise at the
                  till.
                </p>
                <div className="community-actions">
                  <button
                    type="button"
                    className="btn btn-cream btn-large"
                    onClick={() => openAdd()}
                  >
                    <Plus size={18} strokeWidth={2.6} />
                    Add a price
                    <Heart size={15} fill="currentColor" strokeWidth={0} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-cream-outline btn-large"
                    onClick={openAddCafe}
                  >
                    <Store size={17} strokeWidth={2.2} />
                    Add a café
                  </button>
                </div>
                <div className="steps">
                  <div className="step">
                    <span>1</span>
                    <div>
                      <strong>Pick your usual</strong>
                      <small>Any café, any cup.</small>
                    </div>
                  </div>
                  <div className="step">
                    <span>2</span>
                    <div>
                      <strong>Compare the cup</strong>
                      <small>Charts update as prices move.</small>
                    </div>
                  </div>
                  <div className="step">
                    <span>3</span>
                    <div>
                      <strong>Share what you paid</strong>
                      <small>It takes about twenty seconds.</small>
                    </div>
                  </div>
                </div>
              </div>

              <div className="feed-card">
                <div className="feed-head">
                  <div className="feed-title">
                    <span className="feed-live-dot" aria-hidden="true" />
                    <h3>Fresh from the community</h3>
                  </div>
                  <span className="feed-count">{reports.length} sips logged</span>
                </div>
                <ul className="feed-list">
                  {reports.slice(0, 4).map((report) => {
                    const cafe = cafes.find((c) => c.id === report.cafeId)
                    const reportDrink = DRINKS.find((d) => d.id === report.drinkId)
                    const tone = avatarTone(report.author)
                    return (
                      <li key={report.id} className="feed-row">
                        <span
                          className="feed-avatar"
                          style={{ background: tone.bg, color: tone.fg }}
                          aria-hidden="true"
                        >
                          {initials(report.author)}
                        </span>
                        <div className="feed-text">
                          <p>
                            <strong>{report.author}</strong> logged {reportDrink?.name ?? 'coffee'}{' '}
                            at <strong>{cafe?.name ?? 'a café'}</strong>
                          </p>
                          {report.note && <span className="feed-note">“{report.note}”</span>}
                          <span className="feed-time">
                            <Check size={12} strokeWidth={3} />
                            {relativeTime(report.submittedAt)}
                          </span>
                        </div>
                        <span className="feed-price">{formatEUR(report.price)}</span>
                      </li>
                    )
                  })}
                </ul>
                <div className="feed-foot">
                  <Sparkline
                    values={capSpark}
                    color="#D94F70"
                    width={72}
                    height={26}
                    strokeWidth={2}
                  />
                  <span>Lovely. Your price shows up here instantly.</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ============================== FOOTER ============================== */}
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <a href="#top" className="logo">
              <LogoMark />
              <span className="logo-word">kavica</span>
              <span className="logo-tag">Maribor</span>
            </a>
            <p>
              A cosy, community-powered price diary for Maribor’s coffee lovers. Made with ♡ and
              oat milk.
            </p>
          </div>
          <div className="footer-col">
            <h4>Explore</h4>
            <a href="#pulse">Price board</a>
            <a href="#cafes">Café edit</a>
            <a href="#community">Community</a>
            <button type="button" className="footer-link-btn" onClick={() => openAdd()}>
              Add a price
            </button>
            <button type="button" className="footer-link-btn" onClick={openAddCafe}>
              Add a café
            </button>
          </div>
          <div className="footer-col footer-col-wide">
            <h4>Good to know</h4>
            <p className="footer-fine">
              Kavica is a demo project: café names and neighbourhoods are real Maribor
              favourites, while prices, ratings and trends are illustrative sample data. Photos
              are aesthetic stock images via Pexels and don’t necessarily show each café. Always
              check the menu at the counter. Cafés you add, plus your prices and favourites,
              stay in this browser only.
            </p>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {year} Kavica · Maribor, Slovenia</span>
          <span>Good coffee, honest prices. ♡</span>
        </div>
      </footer>

      {/* ============================== MODALS ============================== */}
      {selectedCafe && (
        <CafeModal
          cafe={selectedCafe}
          initialDrinkId={drinkId}
          observations={observations}
          isFavorite={favorites.includes(selectedCafe.id)}
          onToggleFavorite={toggleFavorite}
          onClose={() => setSelectedCafeId(null)}
          onLogPrice={(initial) => openAdd(initial)}
          onRemoveCafe={handleRemoveCafe}
        />
      )}

      {addModal && (
        <AddPriceModal
          key={addModal.key}
          initial={addModal.initial}
          cafes={cafes}
          onClose={() => setAddModal(null)}
          onSubmit={handleAddPrice}
        />
      )}

      {addCafeOpen && (
        <AddCafeModal onClose={() => setAddCafeOpen(false)} onSubmit={handleAddCafe} />
      )}

      {/* ============================== MOBILE DOCK ============================== */}
      <nav className="mobile-dock" aria-label="Quick actions">
        <a href="#pulse" className="dock-item">
          <span className="dock-icon dock-icon-ghost">
            <TrendingUp size={20} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span>Board</span>
        </a>
        <a href="#cafes" className="dock-item">
          <span className="dock-icon dock-icon-ghost">
            <Coffee size={20} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span>Cafés</span>
        </a>
        <button type="button" className="dock-item dock-primary" onClick={() => openAdd()}>
          <span className="dock-icon">
            <Plus size={18} strokeWidth={2.8} aria-hidden="true" />
          </span>
          <span>Add price</span>
        </button>
        <button type="button" className="dock-item" onClick={openAddCafe}>
          <span className="dock-icon dock-icon-soft">
            <Store size={17} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span>Add café</span>
        </button>
      </nav>

      {toast && (
        <div className="toast" role="status" key={toast.id}>
          <span className="toast-icon">
            <Heart size={14} fill="currentColor" strokeWidth={0} />
          </span>
          <p>{toast.message}</p>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">
            <X size={15} strokeWidth={2.5} />
          </button>
        </div>
      )}
    </div>
  )
}
