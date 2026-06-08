'use client'
import { clsx } from 'clsx'
import { Progress } from '@/components/ui/progress'

interface TechnicalIndicatorsProps {
  technicalScore: number
  signals: string[]
  indicators: {
    rsi?: number
    macd?: number
    macdSignal?: number
  }
}

function rsiState(rsi?: number) {
  if (rsi == null) return { label: '데이터 없음', color: 'text-slate-500' }
  if (rsi < 30) return { label: '과매도', color: 'text-emerald-400' }
  if (rsi > 70) return { label: '과매수', color: 'text-red-400' }
  return { label: '중립', color: 'text-slate-300' }
}

export function TechnicalIndicators({ technicalScore, signals, indicators }: TechnicalIndicatorsProps) {
  const rsi = rsiState(indicators.rsi)
  const macdGolden = indicators.macd != null && indicators.macdSignal != null && indicators.macd > indicators.macdSignal

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">기술적 분석</h3>
        <span className="text-sm text-blue-400 font-bold">{technicalScore}/100</span>
      </div>
      <Progress value={technicalScore} indicatorClassName="bg-blue-500" />

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-slate-800/60 p-3">
          <p className="text-xs text-slate-400">RSI (14)</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-lg font-bold text-white">
              {indicators.rsi != null ? indicators.rsi.toFixed(1) : '—'}
            </span>
            <span className={clsx('text-xs font-medium', rsi.color)}>{rsi.label}</span>
          </div>
        </div>
        <div className="rounded-lg bg-slate-800/60 p-3">
          <p className="text-xs text-slate-400">MACD</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-lg font-bold text-white">
              {indicators.macd != null ? indicators.macd.toFixed(3) : '—'}
            </span>
            <span className={clsx('text-xs font-medium', macdGolden ? 'text-emerald-400' : 'text-red-400')}>
              {indicators.macd == null ? '' : macdGolden ? '골든크로스' : '데드크로스'}
            </span>
          </div>
        </div>
      </div>

      <div>
        <p className="text-xs text-slate-400 mb-2">감지된 신호</p>
        {signals.length === 0 ? (
          <p className="text-sm text-slate-500">특이 신호가 없습니다.</p>
        ) : (
          <ul className="space-y-1.5">
            {signals.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
