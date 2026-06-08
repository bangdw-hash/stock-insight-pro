'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Loader2, ChevronRight } from 'lucide-react'
import { clsx } from 'clsx'
import { getRecommendationBadgeColor } from '@/lib/utils/format'

interface Recommendation {
  id: string
  ticker: string
  company_name: string
  market: 'US' | 'KR'
  recommendation_type: string
  entry_price: number
  target_price: number
  total_score: number
}

export function TopRecommendations() {
  const [items, setItems] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/recommendations?limit=5')
      .then((r) => r.json())
      .then((res) => setItems(res.recommendations ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between p-5 border-b border-slate-800">
        <h2 className="font-semibold text-white">오늘의 추천 Top 5</h2>
        <Link href="/stocks" className="text-xs text-blue-400 hover:underline flex items-center gap-0.5">
          전체 보기 <ChevronRight size={14} />
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="animate-spin text-slate-500" size={22} />
        </div>
      ) : items.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500">
          아직 생성된 추천이 없습니다. 매일 오전 8시에 추천이 업데이트됩니다.
        </div>
      ) : (
        <ul className="divide-y divide-slate-800">
          {items.map((r, i) => (
            <li key={r.id}>
              <Link
                href={`/stocks/${encodeURIComponent(r.ticker)}`}
                className="flex items-center gap-3 p-4 hover:bg-slate-800/50 transition-colors"
              >
                <span className="w-6 text-center text-sm font-bold text-slate-500">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">{r.ticker}</span>
                    <span className="text-xs text-slate-500">{r.market === 'US' ? '🇺🇸' : '🇰🇷'}</span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">{r.company_name}</p>
                </div>
                <span className={clsx('text-xs px-2 py-0.5 rounded-md border', getRecommendationBadgeColor(r.recommendation_type))}>
                  {r.recommendation_type}
                </span>
                <span className="text-sm font-bold text-blue-400 w-12 text-right">{r.total_score}점</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
