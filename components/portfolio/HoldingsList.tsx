'use client'
import { useState } from 'react'
import Link from 'next/link'
import { clsx } from 'clsx'
import { TradeModal } from './TradeModal'
import { formatPrice } from '@/lib/utils/format'

export interface Holding {
  id: string
  ticker: string
  market: 'US' | 'KR'
  company_name: string
  quantity: number
  avg_buy_price: number
  currentPrice: number
  evalValue: number
  profitLoss: number
  profitLossPct: number
}

export function HoldingsList({ holdings, onChanged }: { holdings: Holding[]; onChanged?: () => void }) {
  const [sellTarget, setSellTarget] = useState<Holding | null>(null)

  if (holdings.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
        <p className="text-slate-400">보유 중인 종목이 없습니다.</p>
        <Link href="/stocks" className="text-sm text-blue-400 hover:underline mt-2 inline-block">
          종목 탐색하러 가기 →
        </Link>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
      <div className="p-5 border-b border-slate-800">
        <h2 className="font-semibold text-white">보유 종목 ({holdings.length})</h2>
      </div>
      <div className="divide-y divide-slate-800">
        {holdings.map((h) => {
          const up = h.profitLoss >= 0
          return (
            <div key={h.id} className="flex items-center gap-3 p-4">
              <div className="flex-1 min-w-0">
                <Link href={`/stocks/${encodeURIComponent(h.ticker)}`} className="hover:underline">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">{h.ticker}</span>
                    <span className="text-xs">{h.market === 'US' ? '🇺🇸' : '🇰🇷'}</span>
                  </div>
                </Link>
                <p className="text-xs text-slate-400 truncate">{h.company_name}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {h.quantity}주 · 평단 {formatPrice(Number(h.avg_buy_price), h.market)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm font-semibold text-white">{h.evalValue.toLocaleString('ko-KR')}원</p>
                <p className={clsx('text-xs mt-0.5', up ? 'text-emerald-400' : 'text-red-400')}>
                  {up ? '+' : ''}
                  {h.profitLoss.toLocaleString('ko-KR')}원 ({up ? '+' : ''}
                  {h.profitLossPct.toFixed(2)}%)
                </p>
              </div>

              <button
                onClick={() => setSellTarget(h)}
                className="shrink-0 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-red-600 hover:text-white transition-colors"
              >
                매도
              </button>
            </div>
          )
        })}
      </div>

      {sellTarget && (
        <TradeModal
          open={!!sellTarget}
          onOpenChange={(o) => !o && setSellTarget(null)}
          mode="매도"
          ticker={sellTarget.ticker}
          market={sellTarget.market}
          companyName={sellTarget.company_name}
          currentPrice={sellTarget.currentPrice}
          maxQuantity={Number(sellTarget.quantity)}
          onSuccess={onChanged}
        />
      )}
    </div>
  )
}
