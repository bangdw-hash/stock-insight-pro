import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { PERSONAL_USER_ID } from '@/lib/personal'
import { getYahooQuote } from '@/lib/api/yahooFinance'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/portfolio - 포트폴리오 요약 + 보유 종목(현재가 반영)
export async function GET() {
  try {
    const supabase = createAdminClient()

    const [{ data: profile }, { data: holdings }] = await Promise.all([
      supabase.from('profiles').select('virtual_balance').eq('id', PERSONAL_USER_ID).single(),
      supabase.from('virtual_holdings').select('*').eq('user_id', PERSONAL_USER_ID),
    ])

    const cashBalance = Number(profile?.virtual_balance ?? 0)
    const holdingRows = holdings ?? []

    // 보유 종목 현재가 조회
    const enriched = await Promise.all(
      holdingRows.map(async (h) => {
        const quote = await getYahooQuote(h.ticker)
        const currentPrice = quote?.price ?? Number(h.avg_buy_price)
        const evalValue = currentPrice * Number(h.quantity)
        const costValue = Number(h.avg_buy_price) * Number(h.quantity)
        const profitLoss = evalValue - costValue
        const profitLossPct = costValue ? (profitLoss / costValue) * 100 : 0
        return {
          ...h,
          currentPrice,
          evalValue,
          costValue,
          profitLoss: Math.round(profitLoss),
          profitLossPct: Math.round(profitLossPct * 100) / 100,
        }
      })
    )

    const investedValue = enriched.reduce((s, h) => s + h.evalValue, 0)
    const totalCost = enriched.reduce((s, h) => s + h.costValue, 0)
    const totalValue = cashBalance + investedValue
    const totalReturn = investedValue - totalCost
    const totalReturnPct = totalCost ? (totalReturn / totalCost) * 100 : 0

    return NextResponse.json({
      summary: {
        totalValue: Math.round(totalValue),
        cashBalance: Math.round(cashBalance),
        investedValue: Math.round(investedValue),
        totalReturn: Math.round(totalReturn),
        totalReturnPct: Math.round(totalReturnPct * 100) / 100,
        holdingCount: enriched.length,
      },
      holdings: enriched,
    })
  } catch (e) {
    console.error('포트폴리오 조회 오류:', e)
    return NextResponse.json({ error: '포트폴리오를 불러오지 못했습니다.' }, { status: 500 })
  }
}
