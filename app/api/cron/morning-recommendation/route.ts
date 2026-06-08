import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { analyzeStock } from '@/lib/api/stockAnalysis'
import { generateAIReport } from '@/lib/ai/claudeAnalysis'
import { sendDailyRecommendationEmail } from '@/lib/notify/email'
import { sendDailyRecommendationTelegram } from '@/lib/notify/telegram'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

export const runtime = 'nodejs'
export const maxDuration = 300

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

// 분석 대상 기본 종목 풀
const US_WATCHLIST = ['AAPL', 'MSFT', 'NVDA', 'GOOGL', 'AMZN', 'META', 'TSLA', 'SPY', 'QQQ', 'BRK.B']
const KR_WATCHLIST = ['005930.KS', '000660.KS', '035420.KS', '051910.KS', '006400.KS']

export async function POST(req: NextRequest) {
  // GitHub Actions에서 호출 시 인증 헤더 확인
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: '인증 실패' }, { status: 401 })
  }

  const supabase = getSupabase()
  const dateStr = format(new Date(), 'yyyy년 MM월 dd일 (EEE)', { locale: ko })
  const results: any[] = []

  // 미국 5종목 + 한국 5종목 분석
  const targets: { ticker: string; market: 'US' | 'KR' }[] = [
    ...US_WATCHLIST.slice(0, 5).map((t) => ({ ticker: t, market: 'US' as const })),
    ...KR_WATCHLIST.slice(0, 5).map((t) => ({ ticker: t, market: 'KR' as const })),
  ]

  for (const { ticker, market } of targets) {
    const analysis = await analyzeStock(ticker, market)
    if (!analysis) continue

    const aiReport = await generateAIReport(analysis).catch(() => null)

    await supabase.from('stock_recommendations').insert({
      ticker: analysis.ticker,
      market: analysis.market,
      company_name: analysis.companyName,
      recommendation_type: analysis.recommendation,
      target_price: analysis.targetPrice,
      stop_loss_price: analysis.stopLossPrice,
      entry_price: analysis.currentPrice,
      rationale: analysis.signals.join('\n'),
      ai_report: aiReport,
      technical_score: analysis.technicalScore,
      fundamental_score: analysis.fundamentalScore,
      total_score: analysis.totalScore,
    })

    results.push({ ...analysis, aiReport })
  }

  // 점수 내림차순 정렬 후 상위 5건만 알림
  results.sort((a, b) => b.totalScore - a.totalScore)

  const notifyEmail = process.env.NOTIFICATION_EMAIL!
  const telegramChatId = process.env.TELEGRAM_CHAT_ID

  const emailData = results.map((r) => ({
    ticker: r.ticker,
    companyName: r.companyName,
    market: r.market,
    recommendation: r.recommendation,
    currentPrice: r.currentPrice,
    targetPrice: r.targetPrice,
    totalScore: r.totalScore,
    rationale: r.signals.join(', '),
  }))

  if (notifyEmail && emailData.length) {
    await sendDailyRecommendationEmail(notifyEmail, emailData, dateStr).catch((e) =>
      console.error('이메일 발송 오류:', e)
    )
  }

  if (telegramChatId && emailData.length) {
    await sendDailyRecommendationTelegram(telegramChatId, emailData, dateStr).catch((e) =>
      console.error('텔레그램 발송 오류:', e)
    )
  }

  return NextResponse.json({ success: true, count: results.length, date: dateStr })
}
