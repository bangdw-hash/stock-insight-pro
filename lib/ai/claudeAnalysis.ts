import Anthropic from '@anthropic-ai/sdk'
import { AnalysisResult } from '../api/stockAnalysis'

function getClient() {
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })
}

export async function generateAIReport(analysis: AnalysisResult): Promise<string> {
  const prompt = `
당신은 전문 주식 애널리스트입니다. 아래 데이터를 바탕으로 한국어로 투자 분석 리포트를 작성해주세요.

종목: ${analysis.ticker} (${analysis.companyName})
시장: ${analysis.market === 'US' ? '미국' : '한국'}
현재가: ${analysis.currentPrice.toLocaleString()}
기술적 점수: ${analysis.technicalScore}/100
기본적 점수: ${analysis.fundamentalScore}/100
종합 점수: ${analysis.totalScore}/100
추천 의견: ${analysis.recommendation}
목표가: ${analysis.targetPrice.toLocaleString()}
손절가: ${analysis.stopLossPrice.toLocaleString()}
주요 지표:
- RSI: ${analysis.indicators.rsi?.toFixed(2) ?? '데이터 없음'}
- MACD: ${analysis.indicators.macd?.toFixed(4) ?? '데이터 없음'}
- PER: ${analysis.indicators.per ?? '데이터 없음'}
- PBR: ${analysis.indicators.pbr ?? '데이터 없음'}
- ROE: ${analysis.indicators.roe != null ? (analysis.indicators.roe * 100).toFixed(2) + '%' : '데이터 없음'}
감지된 신호: ${analysis.signals.join(', ') || '없음'}

다음 항목을 포함하여 300~500자 분량의 리포트를 작성하세요:
1. 현재 주가 상황 요약
2. 기술적 분석 핵심 포인트
3. 기본적 가치 평가
4. 투자 의견 근거
5. 리스크 요인

마크다운 형식 없이 일반 텍스트로 작성하세요.
`

  const message = await getClient().messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    messages: [{ role: 'user', content: prompt }],
  })

  return (message.content[0] as any).text
}
