import { NextRequest, NextResponse } from 'next/server'
import { getYahooQuote } from '@/lib/api/yahooFinance'

export const runtime = 'nodejs'
export const revalidate = 60

// GET /api/stocks/quote?symbol=AAPL  또는  ?symbols=AAPL,MSFT,^GSPC
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const symbolsParam = searchParams.get('symbols')
  const symbol = searchParams.get('symbol')

  try {
    if (symbolsParam) {
      const symbols = symbolsParam.split(',').map((s) => s.trim()).filter(Boolean)
      const quotes = await Promise.all(symbols.map((s) => getYahooQuote(s)))
      return NextResponse.json({ quotes: quotes.filter(Boolean) })
    }

    if (symbol) {
      const quote = await getYahooQuote(symbol)
      if (!quote) {
        return NextResponse.json({ error: '시세 정보를 찾을 수 없습니다.' }, { status: 404 })
      }
      return NextResponse.json({ quote })
    }

    return NextResponse.json({ error: 'symbol 또는 symbols 파라미터가 필요합니다.' }, { status: 400 })
  } catch (e) {
    console.error('시세 조회 오류:', e)
    return NextResponse.json({ error: '시세 조회 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
