import { ArrowUpRight, Heart, MapPin, Minus, Sparkles, Star, TrendingDown, TrendingUp } from 'lucide-react'
import Sparkline from './Sparkline.jsx'
import { CATEGORIES, cafeImage, formatEUR, formatPct } from '../data.js'

export default function CafeCard({
  cafe,
  drink,
  price,
  changePct,
  sparkValues,
  isFavorite,
  isHighlighted = false,
  onToggleFavorite,
  onOpen,
}) {
  const categoryLabel =
    CATEGORIES.find((c) => c.id === cafe.categories[0])?.label ?? 'Café'
  const trendClass =
    changePct > 0.05 ? 'is-up' : changePct < -0.05 ? 'is-down' : 'is-flat'
  const TrendIcon = changePct > 0.05 ? TrendingUp : changePct < -0.05 ? TrendingDown : Minus

  return (
    <article className={`cafe-card ${isHighlighted ? 'is-highlighted' : ''}`} onClick={onOpen}>
      <div
        className="cafe-card-art"
        style={{ background: `linear-gradient(140deg, ${cafe.cover} 0%, ${cafe.soft} 100%)` }}
      >
        <img
          className="cafe-photo"
          src={cafeImage(cafe)}
          alt=""
          loading="lazy"
          decoding="async"
          draggable="false"
          style={{ objectPosition: cafe.imagePosition }}
        />
        <div className="cafe-art-top">
          <span className="badge badge-category">{categoryLabel}</span>
          {typeof cafe.rating === 'number' ? (
            <span className="badge badge-rating">
              <Star size={12} fill="currentColor" strokeWidth={0} />
              {cafe.rating.toFixed(1)}
            </span>
          ) : (
            <span className="badge badge-new">
              <Sparkles size={11} strokeWidth={2.4} />
              New
            </span>
          )}
        </div>
        <button
          type="button"
          className={`fav-btn ${isFavorite ? 'is-fav' : ''}`}
          onClick={(event) => {
            event.stopPropagation()
            onToggleFavorite(cafe.id)
          }}
          aria-label={isFavorite ? `Remove ${cafe.name} from favourites` : `Save ${cafe.name} to favourites`}
          aria-pressed={isFavorite}
        >
          <Heart size={18} strokeWidth={2.2} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
        <span className="cafe-neighborhood">
          <MapPin size={12} strokeWidth={2.4} />
          {cafe.neighborhood}
        </span>
      </div>

      <div className="cafe-card-body">
        <div className="cafe-card-heading">
          <h3>{cafe.name}</h3>
          <span className="cafe-address">{cafe.address || `${cafe.neighborhood}, Maribor`}</span>
        </div>
        <p className="cafe-blurb">{cafe.blurb}</p>
        <div className="cafe-tags">
          {cafe.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>

        <div className="cafe-card-price">
          <div className="cafe-price-copy">
            <span className="price-label">{drink.name} · today</span>
            <div className="cafe-price-line">
              <strong>{formatEUR(price)}</strong>
              <span className={`trend-pill ${trendClass}`} title="Change over the last 3 months">
                <TrendIcon size={12} strokeWidth={2.6} />
                {formatPct(changePct)}
              </span>
            </div>
          </div>
          <Sparkline values={sparkValues} color={cafe.accent} width={86} height={36} />
        </div>

        <div className="cafe-card-foot">
          <button
            type="button"
            className="cafe-card-link"
            onClick={(event) => {
              event.stopPropagation()
              onOpen()
            }}
            aria-label={`See price history for ${cafe.name}`}
          >
            See price history
            <ArrowUpRight size={16} strokeWidth={2.3} aria-hidden="true" />
          </button>
          <span className="cafe-card-hours">{(cafe.hours || 'Hours soon').split('·')[0].trim()}</span>
        </div>
      </div>
    </article>
  )
}
