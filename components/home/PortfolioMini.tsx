'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Loader2, Wallet, ChevronRight } from 'lucide-react'
import { clsx } from 'clsx'

interface PortfolioSummary {
  totalValue: number
  cashBalance: number
  investedValue: number
  totalReturn: number
  totalReturnPct: number
  holdingCount: number
}

export function PortfolioMini() {
  const [summary, setSummary] = useState<PortfolioSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/portfolio')
      .then((r) => r.json())
      .then((res) => setSummary(res.summary ?? null))
      .catch(() => setSummary(null))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between p-5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Wallet size={18} className="text-blue-400" />
          <h2 className="font-semibold text-white">내 포트폴리오</h2>
        </div>
        <Link href="/portfolio" className="text-xs text-blue-400 hover:underline flex items-center gap-0.5">
          관리 <ChevronRight size={14} />
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="animate-spin text-slate-500" size={20} />
        </div>
      ) : !summary ? (
        <div className="p-6 text-center text-sm text-slate-500">
          포트폴리오 정보를 불러오지 못했습니다.
        </div>
      ) : (
        <div className="p-5 space-y-4">
          <div>
            <p className="text-xs text-slate-400">총 평가금액</p>
            <p className="text-2xl font-bold text-white mt-0.5">
              {summary.totalValue.toLocaleString('ko-KR')}원
            </p>
            <p className={clsx('text-sm mt-1', summary.totalReturn >= 0 ? 'text-emerald-400' : 'text-red-400')}>
              {summary.totalReturn >= 0 ? '+' : ''}
              {summary.totalReturn.toLocaleString('ko-KR')}원 ({summary.totalReturnPct >= 0 ? '+' : ''}
              {summary.totalReturnPct.toFixed(2)}%)
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800">
            <div>
              <p className="text-xs text-slate-400">예수금</p>
              <p className="text-sm font-medium text-slate-200 mt-0.5">
                {summary.cashBalance.toLocaleString('ko-KR')}원
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">보유 종목</p>
              <p className="text-sm font-medium text-slate-200 mt-0.5">{summary.holdingCount}종목</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
