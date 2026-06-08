import axios from 'axios'

const TELEGRAM_API = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`

export async function sendTelegramMessage(chatId: string, text: string) {
  await axios.post(`${TELEGRAM_API}/sendMessage`, {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
  })
}

export async function sendDailyRecommendationTelegram(
  chatId: string,
  recommendations: any[],
  date: string
) {
  const lines = recommendations.slice(0, 5).map((r, i) =>
    `${i + 1}. <b>${r.ticker}</b> (${r.companyName})\n   ${r.market === 'US' ? '🇺🇸' : '🇰🇷'} ${r.recommendation} | 현재가 ${r.currentPrice.toLocaleString()} | 목표가 ${r.targetPrice.toLocaleString()} | 점수 ${r.totalScore}점`
  ).join('\n\n')

  const message = `
📊 <b>스톡인사이트 프로</b>
📅 ${date} 오늘의 추천 Top 5

${lines}

⚠️ AI 분석 기반 참고 자료입니다. 투자 판단은 본인 책임입니다.
`
  await sendTelegramMessage(chatId, message)
}
