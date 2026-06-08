'use client'
import { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown, Loader2 } from 'lucide-react'
import { clsx } from 'clsx'
import { formatChangePercent } from '@/lib/utils/format'

interface IndexQuote {
  name: string
  ticker: string
  price: number
  changePercent: number
}

// 주요 지수: S&P500, 나스닥, 코스피, 코스닥
const INDEX_META = [
  { name: 'S&P 500', ticker: '^GSPC' },
  { name: '나스닥', ticker: '^IXIC' },
  { name: '코스피', ticker: '^KS11' },
  { name: '코스닥', ticker: '^KQ11' },
]

export function MarketSummary() {
  const [data, setData] = useState<IndexQuote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const tickers = INDEX_META.map((i) => i.ticker).join(',')
    fetch(`/api/stocks/quote?symbols=${encodeURIComponent(tickers)}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.error) throw new Error(res.error)
        const quotes: IndexQuote[] = INDEX_META.map((meta) => {
          const q = res.quotes?.find((x: any) => x.ticker === meta.ticker)
          return {
            name: meta.name,
            ticker: meta.ticker,
            price: q?.price ?? 0,
            changePercent: q?.changePercent ?? 0,
          }
        })
        setData(quotes)
      })
      .catch(() => setError('시장 지수를 불러오지 못했습니다.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-28 rounded-xl border border-slate-800 bg-slate-900">
        <Loader2 className="animate-spin text-slate-500" size={22} />
        <span className="ml-2 text-sm text-slate-500">시장 지수 불러오는 중…</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-400">
        {error}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {data.map((idx) => {
        const up = idx.changePercent >= 0
        return (
          <div key={idx.ticker} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">{idx.name}</p>
            <p className="text-lg font-bold text-white mt-1">
              {idx.price ? idx.price.toLocaleString('ko-KR', { maximumFractionDigits: 2 }) : '—'}
            </p>
            <div className={clsx('flex items-center gap-1 text-sm mt-1', up ? 'text-emerald-400' : 'text-red-400')}>
              {up ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>{formatChangePercent(idx.changePercent)}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
