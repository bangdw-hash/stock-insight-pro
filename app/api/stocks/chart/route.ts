import { NextRequest, NextResponse } from 'next/server'
import { getYahooChart } from '@/lib/api/yahooFinance'

export const runtime = 'nodejs'
export const revalidate = 300

// GET /api/stocks/chart?symbol=AAPL&range=3mo
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const symbol = searchParams.get('symbol')
  const range = (searchParams.get('range') as '1mo' | '3mo' | '6mo' | '1y') || '3mo'

  if (!symbol) {
    return NextResponse.json({ error: 'symbol 파라미터가 필요합니다.' }, { status: 400 })
  }

  try {
    const candles = await getYahooChart(symbol, range)
    if (!candles.length) {
      return NextResponse.json({ error: '차트 데이터를 찾을 수 없습니다.' }, { status: 404 })
    }

    // 20일 이동평균선 부가 계산
    const withMA = candles.map((c, i, arr) => {
      const window = arr.slice(Math.max(0, i - 19), i + 1)
      const ma20 = window.reduce((s, x) => s + x.close, 0) / window.length
      return { ...c, ma20: Math.round(ma20 * 100) / 100 }
    })

    return NextResponse.json({ symbol, range, candles: withMA })
  } catch (e) {
    console.error('차트 조회 오류:', e)
    return NextResponse.json({ error: '차트 조회 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
