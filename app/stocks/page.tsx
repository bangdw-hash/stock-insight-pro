'use client'
import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { clsx } from 'clsx'
import { StockSearchBar } from '@/components/stocks/StockSearchBar'
import { StockCard } from '@/components/stocks/StockCard'

interface Recommendation {
  id: string
  ticker: string
  company_name: string
  market: 'US' | 'KR'
  recommendation_type: string
  entry_price: number
  total_score: number
}

const FILTERS = [
  { key: 'all', label: '전체' },
  { key: 'US', label: '🇺🇸 미국' },
  { key: 'KR', label: '🇰🇷 한국' },
] as const

export default function StocksPage() {
  const [filter, setFilter] = useState<'all' | 'US' | 'KR'>('all')
  const [items, setItems] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const q = filter === 'all' ? '' : `&market=${filter}`
    fetch(`/api/recommendations?limit=50${q}`)
      .then((r) => r.json())
      .then((res) => setItems(res.recommendations ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [filter])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">종목 탐색</h1>
        <p className="text-slate-400 text-sm mt-1">종목을 검색하거나 추천 목록을 살펴보세요.</p>
      </div>

      <StockSearchBar />

      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={clsx(
              'px-4 py-1.5 rounded-lg text-sm font-medium transition-colors',
              filter === f.key ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="animate-spin text-slate-500" size={24} />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
          표시할 추천 종목이 없습니다. 매일 오전 8시에 추천이 업데이트됩니다.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {items.map((r) => (
            <StockCard
              key={r.id}
              ticker={r.ticker}
              companyName={r.company_name}
              market={r.market}
              price={Number(r.entry_price)}
              recommendation={r.recommendation_type}
              totalScore={Number(r.total_score)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
