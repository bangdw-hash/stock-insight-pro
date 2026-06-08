import { NextRequest, NextResponse } from 'next/server'
import { searchSymbol } from '@/lib/api/alphaVantage'

export const runtime = 'nodejs'

// 한국 주요 종목 로컬 매핑 (Alpha Vantage 한국 종목 검색 보완용)
const KR_STOCKS = [
  { ticker: '005930.KS', name: '삼성전자', region: '한국', currency: 'KRW' },
  { ticker: '000660.KS', name: 'SK하이닉스', region: '한국', currency: 'KRW' },
  { ticker: '035420.KS', name: 'NAVER', region: '한국', currency: 'KRW' },
  { ticker: '051910.KS', name: 'LG화학', region: '한국', currency: 'KRW' },
  { ticker: '006400.KS', name: '삼성SDI', region: '한국', currency: 'KRW' },
  { ticker: '035720.KS', name: '카카오', region: '한국', currency: 'KRW' },
  { ticker: '005380.KS', name: '현대차', region: '한국', currency: 'KRW' },
  { ticker: '068270.KS', name: '셀트리온', region: '한국', currency: 'KRW' },
]

// GET /api/stocks/search?q=삼성
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')?.trim()

  if (!q) {
    return NextResponse.json({ error: '검색어를 입력하세요.' }, { status: 400 })
  }

  try {
    // 한국어/한국 종목명 매칭
    const krMatches = KR_STOCKS.filter(
      (s) => s.name.includes(q) || s.ticker.toLowerCase().includes(q.toLowerCase())
    ).map((s) => ({ ...s, type: 'Equity', market: 'KR' as const }))

    // 미국·해외 종목은 Alpha Vantage 검색
    let avMatches: any[] = []
    try {
      const results = await searchSymbol(q)
      avMatches = results.map((m: any) => ({
        ticker: m.ticker,
        name: m.name,
        type: m.type,
        region: m.region,
        currency: m.currency,
        market: m.region?.includes('Korea') ? 'KR' : 'US',
      }))
    } catch {
      // Alpha Vantage 실패 시 한국 매칭만 반환
    }

    return NextResponse.json({ results: [...krMatches, ...avMatches] })
  } catch (e) {
    console.error('종목 검색 오류:', e)
    return NextResponse.json({ error: '검색 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
