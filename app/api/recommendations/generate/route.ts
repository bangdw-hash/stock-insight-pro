import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { analyzeStock } from '@/lib/api/stockAnalysis'
import { generateAIReport } from '@/lib/ai/claudeAnalysis'

export const runtime = 'nodejs'
export const maxDuration = 120

// POST /api/recommendations/generate  { tickers: [{ ticker, market }], saveAIReport?: boolean }
// 지정 종목들을 분석하여 추천을 생성·저장한다.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const tickers: { ticker: string; market: 'US' | 'KR' }[] = body.tickers ?? []
    const saveAIReport = body.saveAIReport !== false

    if (!Array.isArray(tickers) || tickers.length === 0) {
      return NextResponse.json({ error: '분석할 종목 목록이 필요합니다.' }, { status: 400 })
    }

    const supabase = createAdminClient()
    const saved: any[] = []

    for (const { ticker, market } of tickers) {
      const analysis = await analyzeStock(ticker, market)
      if (!analysis) continue

      let aiReport: string | null = null
      if (saveAIReport) {
        aiReport = await generateAIReport(analysis).catch(() => null)
      }

      const { data, error } = await supabase
        .from('stock_recommendations')
        .insert({
          ticker: analysis.ticker,
          market: analysis.market,
          company_name: analysis.companyName,
          recommendation_type: analysis.recommendation,
          target_price: analysis.targetPrice,
          stop_loss_price: analysis.stopLossPrice,
          entry_price: analysis.currentPrice,
          rationale: analysis.signals.join('\n'),
          ai_report: aiReport,
          technical_score: analysis.technicalScore,
          fundamental_score: analysis.fundamentalScore,
          total_score: analysis.totalScore,
        })
        .select()
        .single()

      if (!error && data) saved.push(data)
    }

    return NextResponse.json({ success: true, count: saved.length, recommendations: saved })
  } catch (e) {
    console.error('추천 생성 오류:', e)
    return NextResponse.json({ error: '추천 생성 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
