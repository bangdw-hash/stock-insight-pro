import { getQuote, getDailyChart, getCompanyOverview, getRSI, getMACD } from './alphaVantage'
import { getYahooQuote, getYahooChart } from './yahooFinance'
import { resolveCompanyName } from './stockNames'

export interface AnalysisResult {
  ticker: string
  companyName: string
  market: 'US' | 'KR'
  currentPrice: number
  technicalScore: number
  fundamentalScore: number
  totalScore: number
  recommendation: '강력매수' | '매수' | '보유' | '매도' | '강력매도'
  targetPrice: number
  stopLossPrice: number
  signals: string[]
  indicators: {
    rsi?: number
    macd?: number
    macdSignal?: number
    per?: number
    pbr?: number
    roe?: number
    debtRatio?: number
  }
}

function calcRecommendation(score: number): AnalysisResult['recommendation'] {
  if (score >= 80) return '강력매수'
  if (score >= 65) return '매수'
  if (score >= 45) return '보유'
  if (score >= 30) return '매도'
  return '강력매도'
}

function calcTechnicalScore(rsi: number | null, macd: { macd: number; signal: number } | null, priceVsMA: number): number {
  let score = 50
  if (rsi !== null) {
    if (rsi < 30) score += 20
    else if (rsi < 45) score += 10
    else if (rsi > 70) score -= 20
    else if (rsi > 60) score -= 10
  }
  if (macd !== null) {
    if (macd.macd > macd.signal) score += 10
    else score -= 10
  }
  if (priceVsMA > 0 && priceVsMA < 5) score += 5
  else if (priceVsMA < 0 && priceVsMA > -5) score += 8
  else if (priceVsMA < -10) score += 15
  return Math.min(100, Math.max(0, score))
}

function calcFundamentalScore(overview: any): number {
  let score = 50
  const per = parseFloat(overview?.PERatio || '0')
  const pbr = parseFloat(overview?.PriceToBookRatio || '0')
  const roe = parseFloat(overview?.ReturnOnEquityTTM || '0')

  if (per > 0 && per < 15) score += 15
  else if (per > 0 && per < 25) score += 5
  else if (per > 40) score -= 15

  if (pbr > 0 && pbr < 1.5) score += 10
  else if (pbr > 4) score -= 10

  if (roe > 0.15) score += 15
  else if (roe > 0.08) score += 5
  else if (roe < 0) score -= 20

  return Math.min(100, Math.max(0, score))
}

// 한국 종목 여부 판별 (.KS / .KQ 접미사)
function isKoreanTicker(ticker: string): boolean {
  return /\.(KS|KQ)$/i.test(ticker)
}

export async function analyzeStock(ticker: string, market: 'US' | 'KR' = 'US'): Promise<AnalysisResult | null> {
  try {
    const koreanOrFallback = isKoreanTicker(ticker) || market === 'KR'

    // 한국 종목은 Alpha Vantage 지원이 제한적이므로 Yahoo Finance를 우선 사용
    let quote: { price: number } | null = null
    let chart: { close: number }[] = []
    let overview: any = {}
    let rsiData: { rsi: number } | null = null
    let macdData: { macd: number; signal: number } | null = null

    if (koreanOrFallback) {
      const [yQuote, yChart] = await Promise.all([
        getYahooQuote(ticker),
        getYahooChart(ticker, '3mo'),
      ])
      quote = yQuote
      chart = yChart
    } else {
      const [avQuote, avChart, avOverview, avRsi, avMacd] = await Promise.all([
        getQuote(ticker),
        getDailyChart(ticker),
        getCompanyOverview(ticker),
        getRSI(ticker),
        getMACD(ticker),
      ])
      quote = avQuote
      chart = avChart
      overview = avOverview
      rsiData = avRsi
      macdData = avMacd

      // Alpha Vantage 한도 초과·실패 시 Yahoo Finance로 폴백
      if (!quote) {
        const yQuote = await getYahooQuote(ticker)
        const yChart = await getYahooChart(ticker, '3mo')
        quote = yQuote
        chart = yChart.length ? yChart : chart
      }
    }

    if (!quote) return null

    const ma20 =
      chart.length >= 20
        ? chart.slice(-20).reduce((s, c) => s + c.close, 0) / 20
        : quote.price

    const priceVsMA = ((quote.price - ma20) / ma20) * 100

    // RSI 데이터가 없으면 차트로 간이 계산
    if (rsiData === null && chart.length >= 15) {
      rsiData = { rsi: simpleRSI(chart.map((c) => c.close)) }
    }

    const technicalScore = calcTechnicalScore(rsiData?.rsi ?? null, macdData ?? null, priceVsMA)
    const fundamentalScore = calcFundamentalScore(overview)
    const totalScore = Math.round(technicalScore * 0.5 + fundamentalScore * 0.5)

    const signals: string[] = []
    if (rsiData && rsiData.rsi < 30) signals.push('RSI 과매도 구간 (매수 신호)')
    if (rsiData && rsiData.rsi > 70) signals.push('RSI 과매수 구간 (주의)')
    if (macdData && macdData.macd > macdData.signal) signals.push('MACD 골든크로스 (상승 신호)')
    if (priceVsMA < -5) signals.push('20일 이동평균선 하방 이탈 (지지선 확인 필요)')
    if (priceVsMA > 10) signals.push('20일 이동평균선 대비 10% 이상 상승 (과열 주의)')

    return {
      ticker,
      companyName: resolveCompanyName(ticker, overview?.Name),
      market: koreanOrFallback ? 'KR' : 'US',
      currentPrice: quote.price,
      technicalScore,
      fundamentalScore,
      totalScore,
      recommendation: calcRecommendation(totalScore),
      targetPrice: Math.round(quote.price * 1.1 * 100) / 100,
      stopLossPrice: Math.round(quote.price * 0.93 * 100) / 100,
      signals,
      indicators: {
        rsi: rsiData?.rsi,
        macd: macdData?.macd,
        macdSignal: macdData?.signal,
        per: parseFloat(overview?.PERatio || '0') || undefined,
        pbr: parseFloat(overview?.PriceToBookRatio || '0') || undefined,
        roe: parseFloat(overview?.ReturnOnEquityTTM || '0') || undefined,
      },
    }
  } catch (e) {
    console.error(`주식 분석 오류 (${ticker}):`, e)
    return null
  }
}

// 종가 배열로 14일 RSI 간이 계산 (Yahoo 폴백 시 사용)
function simpleRSI(closes: number[], period = 14): number {
  if (closes.length < period + 1) return 50
  const recent = closes.slice(-(period + 1))
  let gains = 0
  let losses = 0
  for (let i = 1; i < recent.length; i++) {
    const diff = recent[i] - recent[i - 1]
    if (diff >= 0) gains += diff
    else losses -= diff
  }
  const avgGain = gains / period
  const avgLoss = losses / period
  if (avgLoss === 0) return 100
  const rs = avgGain / avgLoss
  return Math.round((100 - 100 / (1 + rs)) * 100) / 100
}
