import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getYahooQuote } from '@/lib/api/yahooFinance'
import { calcReturn, judgePerformance } from '@/lib/utils/score'

export const runtime = 'nodejs'
export const maxDuration = 300

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

function daysBetween(from: string, to: Date): number {
  return Math.floor((to.getTime() - new Date(from).getTime()) / (1000 * 60 * 60 * 24))
}

// POST /api/cron/performance-check - 예측 성과 자동 체크 (KST 09:00)
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: '인증 실패' }, { status: 401 })
  }

  const supabase = getSupabase()
  const now = new Date()

  const { data } = await supabase
    .from('stock_recommendations')
    .select('*')
    .or('status_20d.is.null,status_20d.eq.진행중')
    .limit(100)

  const rows = data ?? []
  let updated = 0

  for (const r of rows) {
    const quote = await getYahooQuote(r.ticker)
    if (!quote) continue

    const elapsed = daysBetween(r.recommended_at, now)
    const ret = calcReturn(Number(r.entry_price), quote.price)
    const status = judgePerformance(
      r.recommendation_type,
      Number(r.entry_price),
      quote.price,
      Number(r.target_price),
      Number(r.stop_loss_price)
    )

    const patch: Record<string, any> = { checked_at: now.toISOString() }
    if (elapsed >= 1) {
      patch.result_1d = ret
      patch.status_1d = r.status_1d && r.status_1d !== '진행중' ? r.status_1d : status
    }
    if (elapsed >= 5) {
      patch.result_5d = ret
      patch.status_5d = r.status_5d && r.status_5d !== '진행중' ? r.status_5d : status
    }
    if (elapsed >= 20) {
      patch.result_20d = ret
      patch.status_20d = status
    }

    await supabase.from('stock_recommendations').update(patch).eq('id', r.id)
    updated++
  }

  return NextResponse.json({ success: true, checked: rows.length, updated })
}
