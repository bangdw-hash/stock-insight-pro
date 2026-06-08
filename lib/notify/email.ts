import { Resend } from 'resend'

// 모듈 로드 시점이 아닌 실제 호출 시점에 생성 (빌드 시 잘못된 키로 인한 오류 방지)
function getResend() {
  return new Resend(process.env.RESEND_API_KEY!)
}

interface DailyRecommendation {
  ticker: string
  companyName: string
  market: string
  recommendation: string
  currentPrice: number
  targetPrice: number
  totalScore: number
  rationale: string
}

export async function sendDailyRecommendationEmail(
  to: string,
  recommendations: DailyRecommendation[],
  date: string
) {
  const topItems = recommendations
    .slice(0, 5)
    .map((r, i) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #1e293b;">${i + 1}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #1e293b;font-weight:bold;">${r.ticker}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #1e293b;">${r.companyName}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #1e293b;">${r.market === 'US' ? '🇺🇸 미국' : '🇰🇷 한국'}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #1e293b;color:${r.recommendation.includes('매수') ? '#22c55e' : r.recommendation.includes('매도') ? '#ef4444' : '#94a3b8'};">${r.recommendation}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #1e293b;">${r.currentPrice.toLocaleString()}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #1e293b;color:#3b82f6;">${r.targetPrice.toLocaleString()}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #1e293b;">${r.totalScore}점</td>
      </tr>
    `).join('')

  await getResend().emails.send({
    from: 'Stock Insight Pro <noreply@resend.dev>',
    to,
    subject: `📈 [스톡인사이트] ${date} 오늘의 주식 추천 Top 5`,
    html: `
      <div style="background:#0f172a;color:#f1f5f9;font-family:Arial,sans-serif;padding:24px;max-width:700px;margin:0 auto;border-radius:12px;">
        <h1 style="color:#3b82f6;font-size:24px;margin-bottom:4px;">📊 스톡인사이트 프로</h1>
        <p style="color:#94a3b8;font-size:14px;margin-bottom:24px;">${date} 오전 8시 일일 추천 리포트</p>
        <h2 style="font-size:16px;margin-bottom:12px;">오늘의 추천 종목 Top 5</h2>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead>
            <tr style="background:#1e293b;">
              <th style="padding:8px 12px;text-align:left;">순위</th>
              <th style="padding:8px 12px;text-align:left;">티커</th>
              <th style="padding:8px 12px;text-align:left;">기업명</th>
              <th style="padding:8px 12px;text-align:left;">시장</th>
              <th style="padding:8px 12px;text-align:left;">추천</th>
              <th style="padding:8px 12px;text-align:left;">현재가</th>
              <th style="padding:8px 12px;text-align:left;">목표가</th>
              <th style="padding:8px 12px;text-align:left;">점수</th>
            </tr>
          </thead>
          <tbody>${topItems}</tbody>
        </table>
        <p style="color:#64748b;font-size:11px;margin-top:24px;">
          ※ 본 리포트는 AI 분석 기반 참고 자료이며, 투자 손익에 대한 법적 책임을 지지 않습니다. 투자 판단은 본인의 책임 하에 하시기 바랍니다.
        </p>
      </div>
    `,
  })
}
