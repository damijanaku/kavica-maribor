import { Coffee, TrendingUp } from 'lucide-react'
import Sparkline from './Sparkline.jsx'
import { formatEUR, formatPct } from '../data.js'

function Heart({ cx, cy, s, fill = '#d94f70' }) {
  return (
    <path
      d={`M ${cx} ${cy + 0.38 * s}
          C ${cx - 0.2 * s} ${cy + 0.05 * s}, ${cx - s} ${cy - 0.2 * s}, ${cx - s} ${cy - 0.52 * s}
          C ${cx - s} ${cy - 0.92 * s}, ${cx - 0.38 * s} ${cy - 1.02 * s}, ${cx} ${cy - 0.62 * s}
          C ${cx + 0.38 * s} ${cy - 1.02 * s}, ${cx + s} ${cy - 0.92 * s}, ${cx + s} ${cy - 0.52 * s}
          C ${cx + s} ${cy - 0.2 * s}, ${cx + 0.2 * s} ${cy + 0.05 * s}, ${cx} ${cy + 0.38 * s} Z`}
      fill={fill}
    />
  )
}

function RotatingSticker() {
  return (
    <div className="hero-sticker" aria-hidden="true">
      <svg viewBox="0 0 130 130" className="hero-sticker-svg">
        <circle cx="65" cy="65" r="61" fill="#FFFBF7" />
        <circle
          cx="65"
          cy="65"
          r="55"
          fill="none"
          stroke="#E9A6B5"
          strokeWidth="1.6"
          strokeDasharray="2.5 4.5"
        />
        <defs>
          <path
            id="stickerCircle"
            d="M65,65 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0"
          />
        </defs>
        <text
          fontSize="10.6"
          fontWeight="700"
          letterSpacing="1.5"
          fill="#A63A55"
          fontFamily="'DM Sans Variable', sans-serif"
        >
          <textPath href="#stickerCircle" startOffset="0%" textLength="262">
            GOOD COFFEE · GOOD MOOD · MARIBOR ·
          </textPath>
        </text>
        <Heart cx={65} cy={71} s={17} fill="#D94F70" />
      </svg>
    </div>
  )
}

export default function HeroVisual({ bestCafe, indexValue, indexChangePct, sparkValues }) {
  return (
    <div className="hero-visual">
      <div className="hero-blob hero-blob-a" aria-hidden="true" />
      <div className="hero-blob hero-blob-b" aria-hidden="true" />

      <div className="hero-art-card">
        <figure className="hero-photo">
          <img
            src={`${import.meta.env.BASE_URL}photos/hero-cup.jpg`}
            alt="A pink cup of cappuccino with latte art on a saucer, seen from above"
            draggable="false"
          />
          <div className="hero-photo-top">
            <span className="art-kicker">
              <span className="art-kicker-dot" />
              today’s little ritual
            </span>
            <span className="art-hearts" aria-hidden="true">
              ♡ ♡ ♡
            </span>
          </div>
          <figcaption className="art-caption">cappuccino, oat milk, extra love</figcaption>
        </figure>
      </div>

      <RotatingSticker />

      <div className="float-card float-best">
        <span className="float-icon">
          <Coffee size={18} strokeWidth={2.2} />
        </span>
        <div className="float-text">
          <span className="float-label">Friendliest cappuccino</span>
          <strong>
            {formatEUR(bestCafe.price)} <em>at {bestCafe.name}</em>
          </strong>
        </div>
      </div>

      <div className="float-card float-pulse">
        <div className="pulse-top">
          <span className="float-label">Cappuccino index</span>
          <span className="pulse-change">
            <TrendingUp size={12} strokeWidth={2.6} />
            {formatPct(indexChangePct)}
          </span>
        </div>
        <div className="pulse-bottom">
          <strong>{formatEUR(indexValue)}</strong>
          <Sparkline values={sparkValues} color="#D94F70" width={84} height={34} />
        </div>
        <span className="pulse-note">average cup · last 12 months</span>
      </div>

      <span className="hero-scribble" aria-hidden="true">
        your daily dose of pink
        <svg viewBox="0 0 150 14" className="scribble-arrow">
          <path
            d="M4 10c38-12 88-10 134-2m0 0-10-5m10 5-11 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </div>
  )
}
