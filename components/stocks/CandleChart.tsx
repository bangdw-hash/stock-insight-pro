'use client'
import { useEffect, useState } from 'react'
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { Loader2 } from 'lucide-react'
import { clsx } from 'clsx'

interface Candle {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
  ma20?: number
  range?: [number, number]
}

const RANGES: { key: '1mo' | '3mo' | '6mo' | '1y'; label: string }[] = [
  { key: '1mo', label: '1개월' },
  { key: '3mo', label: '3개월' },
  { key: '6mo', label: '6개월' },
  { key: '1y', label: '1년' },
]

// 캔들 커스텀 셰이프 (상승: 초록 / 하락: 빨강)
function Candle(props: any) {
  const { x, y, width, height, payload } = props
  if (!payload) return null
  const { open, close, high, low } = payload
  const isUp = close >= open
  const color = isUp ? '#22c55e' : '#ef4444'
  const span = high - low || 1
  const ratio = height / span
  const openY = y + (high - open) * ratio
  const closeY = y + (high - close) * ratio
  const bodyY = Math.min(openY, closeY)
  const bodyH = Math.max(1, Math.abs(closeY - openY))
  const cx = x + width / 2
  const bodyW = Math.max(2, width * 0.6)
  return (
    <g>
      <line x1={cx} x2={cx} y1={y} y2={y + height} stroke={color} strokeWidth={1} />
      <rect x={cx - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} fill={color} />
    </g>
  )
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload as Candle
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs shadow-lg">
      <p className="text-slate-400 mb-1">{d.date}</p>
      <p className="text-slate-200">시가 {d.open?.toLocaleString()}</p>
      <p className="text-slate-200">고가 {d.high?.toLocaleString()}</p>
      <p className="text-slate-200">저가 {d.low?.toLocaleString()}</p>
      <p className="text-white font-semibold">종가 {d.close?.toLocaleString()}</p>
      {d.ma20 != null && <p className="text-amber-400">MA20 {d.ma20?.toLocaleString()}</p>}
    </div>
  )
}

export function CandleChart({ symbol }: { symbol: string }) {
  const [range, setRange] = useState<'1mo' | '3mo' | '6mo' | '1y'>('3mo')
  const [data, setData] = useState<Candle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    fetch(`/api/stocks/chart?symbol=${encodeURIComponent(symbol)}&range=${range}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.error) throw new Error(res.error)
        const candles: Candle[] = (res.candles ?? []).map((c: Candle) => ({
          ...c,
          range: [c.low, c.high],
        }))
        setData(candles)
      })
      .catch(() => setError('차트 데이터를 불러오지 못했습니다.'))
      .finally(() => setLoading(false))
  }, [symbol, range])

  const lows = data.map((d) => d.low)
  const highs = data.map((d) => d.high)
  const yMin = lows.length ? Math.min(...lows) * 0.98 : 0
  const yMax = highs.length ? Math.max(...highs) * 1.02 : 100

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-white">가격 차트</h3>
        <div className="flex gap-1 rounded-lg bg-slate-800 p-1">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={clsx(
                'px-2.5 py-1 text-xs rounded-md transition-colors',
                range === r.key ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-72">
          <Loader2 className="animate-spin text-slate-500" size={22} />
        </div>
      ) : error ? (
        <div className="flex items-center justify-center h-72 text-sm text-slate-500">{error}</div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: '#64748b', fontSize: 11 }}
              tickFormatter={(v) => v.slice(5)}
              minTickGap={30}
              axisLine={{ stroke: '#1e293b' }}
            />
            <YAxis
              domain={[yMin, yMax]}
              tick={{ fill: '#64748b', fontSize: 11 }}
              tickFormatter={(v) => v.toLocaleString()}
              width={60}
              axisLine={{ stroke: '#1e293b' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="range" shape={<Candle />} isAnimationActive={false} />
            <Line
              type="monotone"
              dataKey="ma20"
              stroke="#f59e0b"
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
              name="MA20"
            />
          </ComposedChart>
        </ResponsiveContainer>
      )}
      <p className="text-xs text-slate-500 mt-2">※ 캔들(초록=상승, 빨강=하락) · 주황선=20일 이동평균</p>
    </div>
  )
}
