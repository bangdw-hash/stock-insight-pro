'use client'
import { useCallback, useEffect, useState } from 'react'
import { Loader2, RefreshCw } from 'lucide-react'
import { clsx } from 'clsx'
import { HoldingsList, type Holding } from '@/components/portfolio/HoldingsList'
import { ProfitChart } from '@/components/portfolio/ProfitChart'

interface Summary {
  totalValue: number
  cashBalance: number
  investedValue: number
  totalReturn: number
  totalReturnPct: number
  holdingCount: number
}

export default function PortfolioPage() {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [holdings, setHoldings] = useState<Holding[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    fetch('/api/portfolio')
      .then((r) => r.json())
      .then((res) => {
        setSummary(res.summary ?? null)
        setHoldings(res.holdings ?? [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="animate-spin text-slate-500" size={28} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">가상 포트폴리오</h1>
          <p className="text-slate-400 text-sm mt-1">가상 자금으로 투자 전략을 연습해보세요.</p>
        </div>
        <button
          onClick={load}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-sm text-slate-300 hover:bg-slate-700"
        >
          <RefreshCw size={15} /> 새로고침
        </button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">총 평가금액</p>
            <p className="text-xl font-bold text-white mt-1">{summary.totalValue.toLocaleString('ko-KR')}원</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">총 손익</p>
            <p className={clsx('text-xl font-bold mt-1', summary.totalReturn >= 0 ? 'text-emerald-400' : 'text-red-400')}>
              {summary.totalReturn >= 0 ? '+' : ''}
              {summary.totalReturn.toLocaleString('ko-KR')}원
            </p>
            <p className={clsx('text-xs mt-0.5', summary.totalReturnPct >= 0 ? 'text-emerald-400' : 'text-red-400')}>
              {summary.totalReturnPct >= 0 ? '+' : ''}
              {summary.totalReturnPct.toFixed(2)}%
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">예수금</p>
            <p className="text-xl font-bold text-white mt-1">{summary.cashBalance.toLocaleString('ko-KR')}원</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">평가 투자금</p>
            <p className="text-xl font-bold text-white mt-1">{summary.investedValue.toLocaleString('ko-KR')}원</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <HoldingsList holdings={holdings} onChanged={load} />
        </div>
        <div>
          {summary && holdings.length > 0 && (
            <ProfitChart holdings={holdings} cashBalance={summary.cashBalance} />
          )}
        </div>
      </div>
    </div>
  )
}
