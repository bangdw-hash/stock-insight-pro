// 추천 점수 산출 및 성과 판정 로직

export interface ScoreWeights {
  technical: number
  fundamental: number
}

export const DEFAULT_WEIGHTS: ScoreWeights = {
  technical: 0.5,
  fundamental: 0.5,
}

// 가중 종합 점수 계산
export function calcTotalScore(
  technicalScore: number,
  fundamentalScore: number,
  weights: ScoreWeights = DEFAULT_WEIGHTS
): number {
  return Math.round(technicalScore * weights.technical + fundamentalScore * weights.fundamental)
}

// 점수 → 추천 등급
export type Recommendation = '강력매수' | '매수' | '보유' | '매도' | '강력매도'

export function scoreToRecommendation(score: number): Recommendation {
  if (score >= 80) return '강력매수'
  if (score >= 65) return '매수'
  if (score >= 45) return '보유'
  if (score >= 30) return '매도'
  return '강력매도'
}

// 진입가 대비 현재가 수익률(%)
export function calcReturn(entryPrice: number, currentPrice: number): number {
  if (!entryPrice) return 0
  return Math.round(((currentPrice - entryPrice) / entryPrice) * 10000) / 100
}

// 매수 계열 추천의 성과 판정 (목표가 도달=성공, 손절가 이탈=실패)
export type PerformanceStatus = '성공' | '실패' | '진행중'

export function judgePerformance(
  recommendationType: string,
  entryPrice: number,
  currentPrice: number,
  targetPrice: number,
  stopLossPrice: number
): PerformanceStatus {
  const isBuy = recommendationType.includes('매수')
  const isSell = recommendationType.includes('매도')

  if (isBuy) {
    if (currentPrice >= targetPrice) return '성공'
    if (currentPrice <= stopLossPrice) return '실패'
    return '진행중'
  }

  if (isSell) {
    // 매도 추천: 하락하면 성공, 상승하면 실패
    if (currentPrice <= stopLossPrice) return '성공'
    if (currentPrice >= targetPrice) return '실패'
    return '진행중'
  }

  // 보유: 진입가 대비 ±3% 이내면 성공으로 간주
  const ret = calcReturn(entryPrice, currentPrice)
  if (Math.abs(ret) <= 3) return '성공'
  return '진행중'
}

// 적중률 계산 (성공 / (성공 + 실패))
export function calcAccuracy(success: number, fail: number): number {
  const total = success + fail
  if (total === 0) return 0
  return Math.round((success / total) * 1000) / 10
}
