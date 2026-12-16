import { useId } from 'react'

function smoothLine(points) {
  if (points.length < 2) return ''
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] || p2
    const t = 0.18
    const c1x = p1.x + (p2.x - p0.x) * t
    const c1y = p1.y + (p2.y - p0.y) * t
    const c2x = p2.x - (p3.x - p1.x) * t
    const c2y = p2.y - (p3.y - p1.y) * t
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`
  }
  return d
}

export default function Sparkline({
  values = [],
  color = '#d94f70',
  width = 86,
  height = 32,
  strokeWidth = 2.2,
  showArea = true,
  showDot = true,
  className = '',
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  if (!values.length) return null

  const padX = 3
  const padY = 5
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const points = values.map((value, i) => ({
    x: padX + (i / Math.max(1, values.length - 1)) * (width - padX * 2),
    y: padY + (1 - (value - min) / span) * (height - padY * 2),
  }))
  const line = smoothLine(points)
  const last = points[points.length - 1]
  const area = `${line} L ${last.x} ${height} L ${points[0].x} ${height} Z`

  return (
    <svg
      className={`sparkline ${className}`}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`spark-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {showArea && <path d={area} fill={`url(#spark-${uid})`} />}
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {showDot && (
        <>
          <circle cx={last.x} cy={last.y} r="4.6" fill={color} opacity="0.18" />
          <circle cx={last.x} cy={last.y} r="2.3" fill={color} />
        </>
      )}
    </svg>
  )
}
