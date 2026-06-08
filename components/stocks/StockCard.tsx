'use client'
import Link from 'next/link'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { clsx } from 'clsx'
import { formatPrice, formatChangePercent, getRecommendationBadgeColor } from '@/lib/utils/format'

interface StockCardProps {
  ticker: string
  companyName: string
  market: 'US' | 'KR'
  price?: number
  changePercent?: number
  recommendation?: string
  totalScore?: number
}

export function StockCard({
  ticker,
  companyName,
  market,
  price,
  changePercent,
  recommendation,
  totalScore,
}: StockCardProps) {
  const up = (changePercent ?? 0) >= 0

  return (
    <Link
      href={`/stocks/${encodeURIComponent(ticker)}`}
      className="block rounded-xl border border-slate-800 bg-slate-900 p-4 hover:border-slate-700 hover:bg-slate-800/50 transition-colors"
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">{ticker}</span>
            <span className="text-xs">{market === 'US' ? '🇺🇸' : '🇰🇷'}</span>
          </div>
          <p className="text-xs text-slate-400 truncate mt-0.5">{companyName}</p>
        </div>
        {recommendation && (
          <span className={clsx('text-xs px-2 py-0.5 rounded-md border shrink-0', getRecommendationBadgeColor(recommendation))}>
            {recommendation}
          </span>
        )}
      </div>

      <div className="flex items-end justify-between mt-4">
        <div>
          {price != null ? (
            <p className="text-lg font-bold text-white">{formatPrice(price, market)}</p>
          ) : (
            <p className="text-sm text-slate-500">시세 정보 없음</p>
          )}
          {changePercent != null && (
            <div className={clsx('flex items-center gap-1 text-sm mt-0.5', up ? 'text-emerald-400' : 'text-red-400')}>
              {up ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>{formatChangePercent(changePercent)}</span>
            </div>
          )}
        </div>
        {totalScore != null && (
          <div className="text-right">
            <p className="text-xs text-slate-500">종합 점수</p>
            <p className="text-lg font-bold text-blue-400">{totalScore}점</p>
          </div>
        )}
      </div>
    </Link>
  )
}
