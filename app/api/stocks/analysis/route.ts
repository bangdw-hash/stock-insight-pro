import { NextRequest, NextResponse } from 'next/server'
import { analyzeStock } from '@/lib/api/stockAnalysis'
import { generateAIReport } from '@/lib/ai/claudeAnalysis'

// AI SDK 사용으로 Node 런타임 필요
export const runtime = 'nodejs'
export const maxDuration = 60

// GET /api/stocks/analysis?symbol=AAPL&market=US&ai=true
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const symbol = searchParams.get('symbol')
  const market = (searchParams.get('market') as 'US' | 'KR') || 'US'
  const withAI = searchParams.get('ai') === 'true'

  if (!symbol) {
    return NextResponse.json({ error: 'symbol 파라미터가 필요합니다.' }, { status: 400 })
  }

  try {
    const analysis = await analyzeStock(symbol, market)
    if (!analysis) {
      return NextResponse.json({ error: '분석 데이터를 가져올 수 없습니다.' }, { status: 404 })
    }

    let aiReport: string | null = null
    if (withAI) {
      try {
        aiReport = await generateAIReport(analysis)
      } catch (e) {
        console.error('AI 리포트 생성 오류:', e)
        aiReport = 'AI 분석 리포트를 생성하지 못했습니다. 잠시 후 다시 시도해주세요.'
      }
    }

    return NextResponse.json({ analysis, aiReport })
  } catch (e) {
    console.error('종목 분석 오류:', e)
    return NextResponse.json({ error: '분석 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
