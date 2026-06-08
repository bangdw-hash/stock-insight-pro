'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { ArrowLeft, Loader2, TrendingUp, TrendingDown, ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import { clsx } from 'clsx'
import { CandleChart } from '@/components/stocks/CandleChart'
import { TechnicalIndicators } from '@/components/stocks/TechnicalIndicators'
import { FundamentalPanel } from '@/components/stocks/FundamentalPanel'
import { AIReportPanel } from '@/components/stocks/AIReportPanel'
import { TradeModal } from '@/components/portfolio/TradeModal'
import { formatPrice, formatChangePercent, getRecommendationBadgeColor } from '@/lib/utils/format'

function detectMarket(ticker: string): 'US' | 'KR' {
  return /\.(KS|KQ)$/i.test(ticker) ? 'KR' : 'US'
}

export default function StockDetailPage() {
  const params = useParams()
  const ticker = decodeURIComponent(String(params.ticker))
  const market = detectMarket(ticker)

  const [analysis, setAnalysis] = useState<any>(null)
  const [aiReport, setAiReport] = useState<string | null>(null)
  const [quote, setQuote] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [aiLoading, setAiLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [buyOpen, setBuyOpen] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError(null)
    Promise.all([
      fetch(`/api/stocks/analysis?symbol=${encodeURIComponent(ticker)}&market=${market}`).then((r) => r.json()),
      fetch(`/api/stocks/quote?symbol=${encodeURIComponent(ticker)}`).then((r) => r.json()),
    ])
      .then(([a, q]) => {
        if (a.error || !a.analysis) throw new Error(a.error || '분석 데이터를 가져올 수 없습니다.')
        setAnalysis(a.analysis)
        setAiReport(a.aiReport ?? null)
        setQuote(q.quote ?? null)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [ticker, market])

  const generateAI = () => {
    setAiLoading(true)
    fetch(`/api/stocks/analysis?symbol=${encodeURIComponent(ticker)}&market=${market}&ai=true`)
      .then((r) => r.json())
      .then((res) => setAiReport(res.aiReport ?? null))
      .catch(() => setAiReport('AI 리포트 생성에 실패했습니다.'))
      .finally(() => setAiLoading(false))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="animate-spin text-slate-500" size={28} />
        <span className="ml-2 text-slate-500">종목 분석 중…</span>
      </div>
    )
  }

  if (error || !analysis) {
    return (
      <div className="space-y-4">
        <Link href="/stocks" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white">
          <ArrowLeft size={16} /> 종목 탐색으로
        </Link>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
          {error || '데이터를 불러오지 못했습니다.'}
        </div>
      </div>
    )
  }

  const price = quote?.price ?? analysis.currentPrice
  const changePercent = quote?.changePercent ?? 0
  const up = changePercent >= 0

  return (
    <div className="space-y-6">
      <Link href="/stocks" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white">
        <ArrowLeft size={16} /> 종목 탐색으로
      </Link>

      {/* 헤더 */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-white">{analysis.ticker}</h1>
              <span>{market === 'US' ? '🇺🇸' : '🇰🇷'}</span>
              <span className={clsx('text-xs px-2 py-0.5 rounded-md border', getRecommendationBadgeColor(analysis.recommendation))}>
                {analysis.recommendation}
              </span>
            </div>
            <p className="text-sm text-slate-400 mt-1">{analysis.companyName}</p>
            <div className="flex items-end gap-3 mt-3">
              <span className="text-3xl font-bold text-white">{formatPrice(price, market)}</span>
              <span className={clsx('flex items-center gap-1 text-sm mb-1', up ? 'text-emerald-400' : 'text-red-400')}>
                {up ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                {formatChangePercent(changePercent)}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="text-right">
              <p className="text-xs text-slate-500">종합 점수</p>
              <p className="text-3xl font-bold text-blue-400">{analysis.totalScore}점</p>
            </div>
            <button
              onClick={() => setBuyOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
            >
              <ShoppingCart size={16} /> 가상 매수
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-800">
          <div>
            <p className="text-xs text-slate-500">목표가</p>
            <p className="text-sm font-semibold text-blue-400 mt-0.5">{formatPrice(analysis.targetPrice, market)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">손절가</p>
            <p className="text-sm font-semibold text-red-400 mt-0.5">{formatPrice(analysis.stopLossPrice, market)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">기술적 점수</p>
            <p className="text-sm font-semibold text-white mt-0.5">{analysis.technicalScore}점</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">기본적 점수</p>
            <p className="text-sm font-semibold text-white mt-0.5">{analysis.fundamentalScore}점</p>
          </div>
        </div>
      </div>

      <CandleChart symbol={ticker} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TechnicalIndicators
          technicalScore={analysis.technicalScore}
          signals={analysis.signals}
          indicators={analysis.indicators}
        />
        <FundamentalPanel fundamentalScore={analysis.fundamentalScore} indicators={analysis.indicators} />
      </div>

      <AIReportPanel report={aiReport} loading={aiLoading} onGenerate={generateAI} />

      <TradeModal
        open={buyOpen}
        onOpenChange={setBuyOpen}
        mode="매수"
        ticker={analysis.ticker}
        market={market}
        companyName={analysis.companyName}
        currentPrice={price}
      />
    </div>
  )
}
