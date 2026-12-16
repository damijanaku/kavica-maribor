import { useMemo, useState } from 'react'
import { Heart, MapPin, Minus, Plus, Sparkles, Star, Trash2, TrendingDown, TrendingUp } from 'lucide-react'
import Modal from './Modal.jsx'
import PriceChart from './PriceChart.jsx'
import Sparkline from './Sparkline.jsx'
import {
  CATEGORIES,
  DRINKS,
  cafeImage,
  changeOver,
  formatEUR,
  formatPct,
  seriesFor,
} from '../data.js'

const RANGES = [
  { id: '6M', label: '6M', months: 6, back: 5 },
  { id: '1Y', label: '1Y', months: 12, back: 12 },
  { id: '2Y', label: '2Y', months: 24, back: 23 },
]

export default function CafeModal({
  cafe,
  initialDrinkId,
  observations,
  isFavorite,
  onToggleFavorite,
  onClose,
  onLogPrice,
  onRemoveCafe,
}) {
  const [drinkId, setDrinkId] = useState(initialDrinkId || 'cappuccino')
  const [rangeId, setRangeId] = useState('1Y')

  const drink = DRINKS.find((d) => d.id === drinkId) ?? DRINKS[2]
  const range = RANGES.find((r) => r.id === rangeId) ?? RANGES[1]

  const series = useMemo(
    () => seriesFor(cafe, drinkId, observations),
    [cafe, drinkId, observations],
  )
  const chartData = series.slice(-range.months)
  const current = series[series.length - 1].value
  const change = changeOver(series, range.back)
  const trendClass = change.pct > 0.05 ? 'is-up' : change.pct < -0.05 ? 'is-down' : 'is-flat'
  const TrendIcon = change.pct > 0.05 ? TrendingUp : change.pct < -0.05 ? TrendingDown : Minus

  const allPrices = useMemo(
    () =>
      DRINKS.map((d) => {
        const s = seriesFor(cafe, d.id, observations)
        return {
          drink: d,
          price: s[s.length - 1].value,
          values: s.slice(-12).map((point) => point.value),
        }
      }),
    [cafe, observations],
  )

  const diary = useMemo(() => {
    const entries = []
    for (let i = series.length - 1; i >= 0 && entries.length < 5; i--) {
      const point = series[i]
      const prev = i > 0 ? series[i - 1].value : null
      const isLatest = entries.length === 0
      const changed =
        isLatest || prev === null || Math.abs(point.value - prev) > 0.001 || point.isObserved
      if (!changed) continue
      entries.push({
        key: point.key,
        full: point.full,
        value: point.value,
        delta: prev === null ? 0 : point.value - prev,
        isObserved: point.isObserved,
      })
    }
    return entries
  }, [series])

  const categoryLabels = cafe.categories
    .map((id) => CATEGORIES.find((c) => c.id === id)?.label)
    .filter(Boolean)

  return (
    <Modal onClose={onClose} labelledBy="cafe-modal-title" size="lg" className="cafe-modal">
      <div
        className="cafe-modal-banner"
        style={{ background: `linear-gradient(135deg, ${cafe.cover} 0%, ${cafe.soft} 100%)` }}
      >
        <img
          className="cafe-modal-photo"
          src={cafeImage(cafe)}
          alt=""
          draggable="false"
          style={{ objectPosition: cafe.imagePosition }}
        />
        <div className="cafe-modal-scrim" aria-hidden="true" />
        <div className="cafe-modal-banner-tags">
          {categoryLabels.map((label) => (
            <span key={label} className="badge badge-category">
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="cafe-modal-body">
        <div className="cafe-modal-head">
          <div className="cafe-modal-intro">
            <span className="cafe-modal-loc">
              <MapPin size={13} strokeWidth={2.4} />
              {[cafe.neighborhood, cafe.address].filter(Boolean).join(' · ')}
            </span>
            <h2 id="cafe-modal-title">{cafe.name}</h2>
            <p>{cafe.blurb}</p>
            <div className="cafe-modal-meta">
              {typeof cafe.rating === 'number' ? (
                <span className="meta-chip meta-rating">
                  <Star size={13} fill="currentColor" strokeWidth={0} />
                  {cafe.rating.toFixed(1)}
                </span>
              ) : (
                <span className="meta-chip meta-new">
                  <Sparkles size={12} strokeWidth={2.3} />
                  New on Kavica
                </span>
              )}
              <span className="meta-chip">{cafe.hours || 'Hours not added yet'}</span>
              {cafe.tags.map((tag) => (
                <span key={tag} className="meta-chip">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            className={`fav-btn fav-btn-large ${isFavorite ? 'is-fav' : ''}`}
            onClick={() => onToggleFavorite(cafe.id)}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? 'Remove from favourites' : 'Save to favourites'}
          >
            <Heart size={20} strokeWidth={2.2} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="drink-tabs drink-tabs-inline" role="group" aria-label="Choose a drink">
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

        <div className="cafe-modal-grid">
          <div className="modal-chart-card">
            <div className="modal-chart-head">
              <div>
                <span className="price-label">{drink.name} · this month</span>
                <div className="modal-price-line">
                  <strong>{formatEUR(current)}</strong>
                  <span className={`trend-pill ${trendClass}`}>
                    <TrendIcon size={12} strokeWidth={2.6} />
                    {formatPct(change.pct)}
                    <span className="trend-context">
                      {range.id === '2Y' ? 'vs 2 yrs ago' : `vs ${range.months} mo ago`}
                    </span>
                  </span>
                </div>
              </div>
              <div className="range-toggle range-toggle-small" role="group" aria-label="Time range">
                {RANGES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={r.id === rangeId ? 'is-active' : ''}
                    onClick={() => setRangeId(r.id)}
                    aria-pressed={r.id === rangeId}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
            <PriceChart
              data={chartData}
              color={cafe.accent}
              gradientFrom={cafe.accent === '#4F7A58' ? '#9BC9A8' : '#ec8ca0'}
              gradientTo={cafe.accent === '#4F7A58' ? '#3F7D5B' : '#c23a5c'}
              height={232}
              label={`${cafe.name} ${drink.name} price history`}
            />
          </div>

          <aside className="modal-side">
            <div className="modal-side-card">
              <h3>The menu board</h3>
              <ul className="menu-list">
                {allPrices.map((row) => (
                  <li key={row.drink.id}>
                    <button
                      type="button"
                      className={`menu-row ${row.drink.id === drinkId ? 'is-active' : ''}`}
                      onClick={() => setDrinkId(row.drink.id)}
                    >
                      <span className="menu-name">
                        {row.drink.name}
                        <Sparkline
                          values={row.values}
                          color={cafe.accent}
                          width={48}
                          height={20}
                          strokeWidth={1.8}
                          showArea={false}
                          showDot={false}
                        />
                      </span>
                      <strong>{formatEUR(row.price)}</strong>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="modal-side-card">
              <h3>Price diary</h3>
              <ul className="diary-list">
                {diary.map((entry) => (
                  <li key={entry.key}>
                    <span className="diary-month">
                      {entry.full}
                      {entry.isObserved && <em>community</em>}
                    </span>
                    <span className="diary-value">
                      <strong>{formatEUR(entry.value)}</strong>
                      {Math.abs(entry.delta) > 0.001 && (
                        <small className={entry.delta > 0 ? 'delta-up' : 'delta-down'}>
                          {entry.delta > 0 ? '+' : '−'}
                          {Math.abs(entry.delta).toFixed(2)}
                        </small>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <div className="modal-cta">
          <div>
            <strong>Paid a different price?</strong>
            <span>Your update helps everyone keep their coffee habit in check.</span>
            {cafe.isCustom && onRemoveCafe && (
              <button
                type="button"
                className="modal-remove-btn"
                onClick={() => onRemoveCafe(cafe.id)}
              >
                <Trash2 size={13} strokeWidth={2.3} />
                Remove this café
              </button>
            )}
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onLogPrice({ cafeId: cafe.id, drinkId })}
          >
            <Plus size={17} strokeWidth={2.6} />
            Log a price here
          </button>
        </div>
      </div>
    </Modal>
  )
}
