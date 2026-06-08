import axios from 'axios'

// Yahoo Finance 비공식 차트 API 래퍼 (Alpha Vantage fallback)
// 한국 종목(예: 005930.KS)과 미국 종목 모두 지원
const CHART_URL = 'https://query1.finance.yahoo.com/v8/finance/chart'
const QUOTE_URL = 'https://query1.finance.yahoo.com/v7/finance/quote'

const headers = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
}

export interface YahooQuote {
  ticker: string
  price: number
  change: number
  changePercent: number
  volume: number
  high: number
  low: number
  open: number
  prevClose: number
  currency: string
}

export async function getYahooQuote(symbol: string): Promise<YahooQuote | null> {
  try {
    const res = await axios.get(`${CHART_URL}/${encodeURIComponent(symbol)}`, {
      params: { interval: '1d', range: '5d' },
      headers,
    })
    const result = res.data?.chart?.result?.[0]
    if (!result) return null

    const meta = result.meta
    const price = meta.regularMarketPrice
    const prevClose = meta.chartPreviousClose ?? meta.previousClose ?? price
    const change = price - prevClose
    const quotes = result.indicators?.quote?.[0] ?? {}
    const lastIdx = (result.timestamp?.length ?? 1) - 1

    return {
      ticker: symbol,
      price,
      change,
      changePercent: prevClose ? (change / prevClose) * 100 : 0,
      volume: quotes.volume?.[lastIdx] ?? meta.regularMarketVolume ?? 0,
      high: quotes.high?.[lastIdx] ?? meta.regularMarketDayHigh ?? price,
      low: quotes.low?.[lastIdx] ?? meta.regularMarketDayLow ?? price,
      open: quotes.open?.[lastIdx] ?? price,
      prevClose,
      currency: meta.currency ?? 'USD',
    }
  } catch (e) {
    console.error(`Yahoo Finance 시세 조회 오류 (${symbol}):`, e)
    return null
  }
}

export interface YahooCandle {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export async function getYahooChart(
  symbol: string,
  range: '1mo' | '3mo' | '6mo' | '1y' = '3mo'
): Promise<YahooCandle[]> {
  try {
    const res = await axios.get(`${CHART_URL}/${encodeURIComponent(symbol)}`, {
      params: { interval: '1d', range },
      headers,
    })
    const result = res.data?.chart?.result?.[0]
    if (!result?.timestamp) return []

    const ts: number[] = result.timestamp
    const q = result.indicators.quote[0]

    return ts
      .map((t, i) => ({
        date: new Date(t * 1000).toISOString().slice(0, 10),
        open: q.open[i],
        high: q.high[i],
        low: q.low[i],
        close: q.close[i],
        volume: q.volume[i],
      }))
      .filter((c) => c.close != null)
  } catch (e) {
    console.error(`Yahoo Finance 차트 조회 오류 (${symbol}):`, e)
    return []
  }
}

// 시장 지수 조회용 헬퍼 (^GSPC, ^IXIC, ^KS11 등)
export async function getYahooIndices(symbols: string[]) {
  const results = await Promise.all(symbols.map((s) => getYahooQuote(s)))
  return results.filter(Boolean) as YahooQuote[]
}
