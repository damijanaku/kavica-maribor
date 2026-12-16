import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { formatEUR } from '../data.js'

function useContainerWidth(ref) {
  const [width, setWidth] = useState(640)
  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    const update = (w) => setWidth(Math.max(260, Math.round(w)))
    update(node.getBoundingClientRect().width)
    if (typeof ResizeObserver === 'undefined') {
      const onResize = () => update(node.getBoundingClientRect().width)
      window.addEventListener('resize', onResize)
      return () => window.removeEventListener('resize', onResize)
    }
    const ro = new ResizeObserver((entries) => {
      update(entries[0].contentRect.width)
    })
    ro.observe(node)
    return () => ro.disconnect()
  }, [ref])
  return width
}

function niceTicks(min, max) {
  const rawSpan = max - min
  const rawStep = (rawSpan || 0.1) / 3
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)))
  const candidates = [1, 2, 2.5, 5, 10].map((m) => m * mag)
  const step = candidates.find((c) => c >= rawStep) || mag * 10
  let lo = Math.floor((min - step * 0.6) / step) * step
  let hi = Math.ceil((max + step * 0.7) / step) * step
  if (lo < 0) lo = 0
  if (hi - lo < step * 2) hi = lo + step * 2
  const ticks = []
  for (let v = lo; v <= hi + step / 1000; v += step) {
    ticks.push(Math.round(v * 1000) / 1000)
  }
  return { lo, hi, ticks }
}

function smoothPath(points) {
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

function tickLabel(point, index) {
  const isEdge = index === 0
  const isJanuary = point.monthIndex === 0
  if (isJanuary || isEdge) return `${point.label} ’${point.shortYear}`
  return point.label
}

export default function PriceChart({
  data,
  color = '#d94f70',
  gradientFrom = '#ec8ca0',
  gradientTo = '#c23a5c',
  axisColor = '#ad8a90',
  gridColor = '#f1e2e2',
  height = 280,
  compact = false,
  label = 'Coffee price',
  footnote,
  valuePrefix,
}) {
  const wrapRef = useRef(null)
  const svgRef = useRef(null)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const width = useContainerWidth(wrapRef)
  const [hover, setHover] = useState(null)

  const margins = useMemo(
    () => ({
      top: 46,
      right: width < 420 ? 12 : 18,
      bottom: 34,
      left: width < 420 ? 40 : 48,
    }),
    [width],
  )

  const { lo, hi, ticks } = useMemo(() => {
    const values = data.map((d) => d.value)
    return niceTicks(Math.min(...values), Math.max(...values))
  }, [data])

  const plotW = Math.max(10, width - margins.left - margins.right)
  const plotH = Math.max(10, height - margins.top - margins.bottom)

  const xFor = (i) => margins.left + (i / Math.max(1, data.length - 1)) * plotW
  const yFor = (v) => margins.top + (1 - (v - lo) / (hi - lo || 1)) * plotH

  const points = data.map((d, i) => ({ x: xFor(i), y: yFor(d.value) }))
  const line = smoothPath(points)
  const baseY = margins.top + plotH
  const area = `${line} L ${points[points.length - 1].x} ${baseY} L ${points[0].x} ${baseY} Z`

  const tickIndices = useMemo(() => {
    const n = data.length
    const set = new Set()

    if (width >= 560) {
      if (n <= 6) {
        for (let i = 0; i < n; i++) set.add(i)
      } else if (n <= 12) {
        for (let i = 0; i < n; i += 2) set.add(i)
        set.add(n - 1)
      } else {
        for (let i = 0; i < n; i += 4) set.add(i)
        set.add(n - 1)
      }
      return [...set].sort((a, b) => a - b)
    }

    // Narrow charts: space labels by real pixels, not just point count,
    // so month names never collide on phones.
    const innerW = Math.max(10, width - margins.left - margins.right)
    const spacing = innerW / Math.max(1, n - 1)
    const minGap = 54
    const step = Math.max(1, Math.ceil(minGap / spacing))
    for (let i = 0; i < n - 1; i += step) set.add(i)
    const previous = [...set].pop()
    if (previous === undefined) {
      set.add(n - 1)
    } else if ((n - 1 - previous) * spacing >= minGap * 0.85) {
      set.add(n - 1)
    }
    return [...set].sort((a, b) => a - b)
  }, [data.length, width, margins.left, margins.right])

  const active = hover == null ? data.length - 1 : Math.min(hover, data.length - 1)
  const activePoint = points[active]
  const activeDatum = data[active]
  const tooltipLeft = Math.min(Math.max(activePoint.x, 68), Math.max(68, width - 68))

  const handleMove = (event) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const scaleX = width / rect.width
    const px = (event.clientX - rect.left) * scaleX
    const ratio = Math.min(1, Math.max(0, (px - margins.left) / plotW))
    setHover(Math.round(ratio * (data.length - 1)))
  }

  return (
    <div className="price-chart" ref={wrapRef}>
      <svg
        ref={svgRef}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${label} over time. Latest value ${formatEUR(data[data.length - 1].value)}.`}
        onPointerMove={handleMove}
        onPointerDown={handleMove}
        onPointerLeave={() => setHover(null)}
        onPointerCancel={() => setHover(null)}
      >
        <defs>
          <linearGradient id={`chartArea-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="70%" stopColor={color} stopOpacity="0.07" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`chartLine-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={gradientFrom} />
            <stop offset="55%" stopColor={color} />
            <stop offset="100%" stopColor={gradientTo} />
          </linearGradient>
        </defs>

        {/* horizontal grid + y labels */}
        {ticks.map((tick) => {
          const y = yFor(tick)
          return (
            <g key={tick}>
              <line
                x1={margins.left}
                x2={width - margins.right}
                y1={y}
                y2={y}
                stroke={gridColor}
                strokeWidth="1"
                strokeDasharray={tick === ticks[0] ? '0' : '3 5'}
              />
              <text
                x={margins.left - 10}
                y={y + 3.5}
                textAnchor="end"
                fontSize="11"
                fontWeight="600"
                fill={axisColor}
              >
                {valuePrefix || `€${tick.toFixed(2)}`}
              </text>
            </g>
          )
        })}

        {/* x labels */}
        {tickIndices.map((i) => {
          const anchor =
            i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'
          return (
            <text
              key={i}
              x={xFor(i)}
              y={height - 10}
              textAnchor={anchor}
              fontSize="11"
              fontWeight="600"
              fill={axisColor}
            >
              {tickLabel(data[i], i)}
            </text>
          )
        })}

        <path d={area} fill={`url(#chartArea-${uid})`} />
        <path
          d={line}
          fill="none"
          stroke={`url(#chartLine-${uid})`}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* hover guide */}
        <line
          x1={activePoint.x}
          x2={activePoint.x}
          y1={margins.top - 6}
          y2={baseY}
          stroke={color}
          strokeWidth="1.2"
          strokeDasharray="4 5"
          opacity="0.45"
        />
        <circle cx={activePoint.x} cy={activePoint.y} r="10" fill={color} opacity="0.14" />
        <circle
          cx={activePoint.x}
          cy={activePoint.y}
          r="5.2"
          fill="#fff"
          stroke={color}
          strokeWidth="3"
        />
      </svg>

      <div
        className="chart-tooltip"
        style={{ left: tooltipLeft, top: Math.max(activePoint.y - 12, 52) }}
        aria-hidden="true"
      >
        <span className="chart-tooltip-month">{activeDatum.full}</span>
        <strong>{formatEUR(activeDatum.value)}</strong>
        {activeDatum.isObserved && <em>community price</em>}
      </div>

      {footnote && <p className="chart-footnote">{footnote}</p>}
      {compact ? null : null}
    </div>
  )
}
