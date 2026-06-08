import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { sendDailyRecommendationEmail } from '@/lib/notify/email'
import { sendDailyRecommendationTelegram } from '@/lib/notify/telegram'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

export const runtime = 'nodejs'

// POST /api/notify/daily - 오늘 추천 Top5를 이메일/텔레그램으로 발송
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const supabase = createAdminClient()

    const dateStr = format(new Date(), 'yyyy년 MM월 dd일 (EEE)', { locale: ko })

    // 오늘자 상위 추천 5건
    const { data: recs } = await supabase
      .from('stock_recommendations')
      .select('*')
      .order('total_score', { ascending: false })
      .order('recommended_at', { ascending: false })
      .limit(5)

    const recommendations = (recs ?? []).map((r) => ({
      ticker: r.ticker,
      companyName: r.company_name,
      market: r.market,
      recommendation: r.recommendation_type,
      currentPrice: Number(r.entry_price),
      targetPrice: Number(r.target_price),
      totalScore: Number(r.total_score),
      rationale: r.rationale ?? '',
    }))

    if (recommendations.length === 0) {
      return NextResponse.json({ error: '발송할 추천이 없습니다.' }, { status: 404 })
    }

    const email = body.email || process.env.NOTIFICATION_EMAIL
    const telegramChatId = body.telegramChatId || process.env.TELEGRAM_CHAT_ID
    const results: Record<string, string> = {}

    if (email) {
      try {
        await sendDailyRecommendationEmail(email, recommendations, dateStr)
        await supabase.from('notification_logs').insert({
          type: '이메일', recipient: email, subject: `${dateStr} 오늘의 추천`, status: '성공',
        })
        results.email = '성공'
      } catch (e) {
        await supabase.from('notification_logs').insert({
          type: '이메일', recipient: email, subject: `${dateStr} 오늘의 추천`, status: '실패',
        })
        results.email = '실패'
      }
    }

    if (telegramChatId) {
      try {
        await sendDailyRecommendationTelegram(telegramChatId, recommendations, dateStr)
        await supabase.from('notification_logs').insert({
          type: '텔레그램', recipient: telegramChatId, subject: `${dateStr} 오늘의 추천`, status: '성공',
        })
        results.telegram = '성공'
      } catch (e) {
        await supabase.from('notification_logs').insert({
          type: '텔레그램', recipient: telegramChatId, subject: `${dateStr} 오늘의 추천`, status: '실패',
        })
        results.telegram = '실패'
      }
    }

    return NextResponse.json({ success: true, date: dateStr, results })
  } catch (e) {
    console.error('일일 알림 발송 오류:', e)
    return NextResponse.json({ error: '알림 발송 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
