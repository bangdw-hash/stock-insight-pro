'use client'
import { Progress } from '@/components/ui/progress'

interface FundamentalPanelProps {
  fundamentalScore: number
  indicators: {
    per?: number
    pbr?: number
    roe?: number
    debtRatio?: number
  }
}

function metricRow(label: string, value: string, hint: string) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-slate-800 last:border-0">
      <div>
        <p className="text-sm text-slate-200">{label}</p>
        <p className="text-xs text-slate-500">{hint}</p>
      </div>
      <span className="text-sm font-bold text-white">{value}</span>
    </div>
  )
}

export function FundamentalPanel({ fundamentalScore, indicators }: FundamentalPanelProps) {
  const fmt = (v?: number) => (v != null && !Number.isNaN(v) ? v.toFixed(2) : '—')

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">기본적 분석</h3>
        <span className="text-sm text-blue-400 font-bold">{fundamentalScore}/100</span>
      </div>
      <Progress value={fundamentalScore} indicatorClassName="bg-emerald-500" />

      <div>
        {metricRow('PER (주가수익비율)', fmt(indicators.per), '낮을수록 저평가')}
        {metricRow('PBR (주가순자산비율)', fmt(indicators.pbr), '1 미만이면 저평가')}
        {metricRow(
          'ROE (자기자본이익률)',
          indicators.roe != null ? (indicators.roe * 100).toFixed(2) + '%' : '—',
          '높을수록 수익성 우수'
        )}
        {indicators.debtRatio != null && metricRow('부채비율', fmt(indicators.debtRatio) + '%', '낮을수록 안정적')}
      </div>
    </div>
  )
}
