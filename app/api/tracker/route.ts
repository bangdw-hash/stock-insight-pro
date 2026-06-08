import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getYahooQuote } from '@/lib/api/yahooFinance'
import { calcReturn, judgePerformance, calcAccuracy } from '@/lib/utils/score'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 120

// 일 단위 경과 계산
function daysBetween(from: string, to: Date): number {
  const f = new Date(from).getTime()
  return Math.floor((to.getTime() - f) / (1000 * 60 * 60 * 24))
}

// GET /api/tracker - 예측 성과 통계 + 히스토리
export async function GET() {
  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('stock_recommendations')
      .select('*')
      .order('recommended_at', { ascending: false })
      .limit(200)

    if (error) throw error
    const rows = data ?? []

    const tally = (field: 'status_1d' | 'status_5d' | 'status_20d') => {
      const success = rows.filter((r) => r[field] === '성공').length
      const fail = rows.filter((r) => r[field] === '실패').length
      const progress = rows.filter((r) => r[field] === '진행중').length
      return { success, fail, progress, accuracy: calcAccuracy(success, fail) }
    }

    return NextResponse.json({
      stats: {
        total: rows.length,
        d1: tally('status_1d'),
        d5: tally('status_5d'),
        d20: tally('status_20d'),
      },
      history: rows,
    })
  } catch (e) {
    console.error('성과 통계 조회 오류:', e)
    return NextResponse.json({ error: '성과 통계를 불러오지 못했습니다.' }, { status: 500 })
  }
}

// POST /api/tracker - 성과 자동 업데이트 (GitHub Actions 크론에서 호출)
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: '인증 실패' }, { status: 401 })
  }

  try {
    const supabase = createAdminClient()
    const now = new Date()

    // 아직 20일 성과가 확정되지 않은 추천만 점검
    const { data, error } = await supabase
      .from('stock_recommendations')
      .select('*')
      .or('status_20d.is.null,status_20d.eq.진행중')
      .limit(100)

    if (error) throw error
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
      } else {
        patch.status_1d = '진행중'
      }
      if (elapsed >= 5) {
        patch.result_5d = ret
        patch.status_5d = r.status_5d && r.status_5d !== '진행중' ? r.status_5d : status
      } else if (elapsed >= 1) {
        patch.status_5d = '진행중'
      }
      if (elapsed >= 20) {
        patch.result_20d = ret
        patch.status_20d = status
      } else if (elapsed >= 1) {
        patch.status_20d = '진행중'
      }

      await supabase.from('stock_recommendations').update(patch).eq('id', r.id)
      updated++
    }

    return NextResponse.json({ success: true, checked: rows.length, updated })
  } catch (e) {
    console.error('성과 업데이트 오류:', e)
    return NextResponse.json({ error: '성과 업데이트 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
