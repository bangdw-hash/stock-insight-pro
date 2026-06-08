'use client'
import Link from 'next/link'
import { clsx } from 'clsx'
import { getRecommendationBadgeColor, formatDate } from '@/lib/utils/format'

export interface PredictionRow {
  id: string
  ticker: string
  company_name: string
  market: 'US' | 'KR'
  recommendation_type: string
  entry_price: number
  target_price: number
  total_score: number
  recommended_at: string
  result_1d: number | null
  result_5d: number | null
  result_20d: number | null
  status_1d: string | null
  status_5d: string | null
  status_20d: string | null
}

function StatusBadge({ status, result }: { status: string | null; result: number | null }) {
  if (!status) return <span className="text-xs text-slate-600">—</span>
  const color =
    status === '성공'
      ? 'bg-emerald-500/20 text-emerald-400'
      : status === '실패'
      ? 'bg-red-500/20 text-red-400'
      : 'bg-slate-600/30 text-slate-400'
  return (
    <span className={clsx('inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs', color)}>
      {status}
      {result != null && <span className="opacity-80">({result > 0 ? '+' : ''}{result.toFixed(1)}%)</span>}
    </span>
  )
}

export function PredictionHistory({ rows }: { rows: PredictionRow[] }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
        아직 추적 중인 예측이 없습니다.
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
      <div className="p-5 border-b border-slate-800">
        <h2 className="font-semibold text-white">예측 히스토리</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 border-b border-slate-800">
              <th className="px-4 py-3 font-medium">종목</th>
              <th className="px-4 py-3 font-medium">추천</th>
              <th className="px-4 py-3 font-medium">점수</th>
              <th className="px-4 py-3 font-medium">추천일</th>
              <th className="px-4 py-3 font-medium">1일</th>
              <th className="px-4 py-3 font-medium">5일</th>
              <th className="px-4 py-3 font-medium">20일</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-slate-800/40">
                <td className="px-4 py-3">
                  <Link href={`/stocks/${encodeURIComponent(r.ticker)}`} className="hover:underline">
                    <span className="font-medium text-white">{r.ticker}</span>
                    <span className="ml-1 text-xs">{r.market === 'US' ? '🇺🇸' : '🇰🇷'}</span>
                    <p className="text-xs text-slate-500 truncate max-w-[120px]">{r.company_name}</p>
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className={clsx('text-xs px-2 py-0.5 rounded-md border', getRecommendationBadgeColor(r.recommendation_type))}>
                    {r.recommendation_type}
                  </span>
                </td>
                <td className="px-4 py-3 font-bold text-blue-400">{r.total_score}</td>
                <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">{formatDate(r.recommended_at)}</td>
                <td className="px-4 py-3"><StatusBadge status={r.status_1d} result={r.result_1d} /></td>
                <td className="px-4 py-3"><StatusBadge status={r.status_5d} result={r.result_5d} /></td>
                <td className="px-4 py-3"><StatusBadge status={r.status_20d} result={r.result_20d} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
