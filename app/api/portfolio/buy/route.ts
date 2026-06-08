import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { PERSONAL_USER_ID } from '@/lib/personal'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/portfolio/buy  { ticker, market, companyName, quantity, price }
export async function POST(req: NextRequest) {
  try {
    const supabase = createAdminClient()
    const { ticker, market, companyName, quantity, price } = await req.json()
    const qty = Number(quantity)
    const px = Number(price)

    if (!ticker || !qty || qty <= 0 || !px || px <= 0) {
      return NextResponse.json({ error: '매수 정보가 올바르지 않습니다.' }, { status: 400 })
    }

    const total = qty * px

    const { data: profile } = await supabase
      .from('profiles')
      .select('virtual_balance')
      .eq('id', PERSONAL_USER_ID)
      .single()

    const balance = Number(profile?.virtual_balance ?? 0)
    if (balance < total) {
      return NextResponse.json(
        { error: `예수금이 부족합니다. (필요 ${total.toLocaleString('ko-KR')}원 / 보유 ${balance.toLocaleString('ko-KR')}원)` },
        { status: 400 }
      )
    }

    // 기존 보유 종목 확인 → 평단가 갱신
    const { data: existing } = await supabase
      .from('virtual_holdings')
      .select('*')
      .eq('user_id', PERSONAL_USER_ID)
      .eq('ticker', ticker)
      .maybeSingle()

    if (existing) {
      const newQty = Number(existing.quantity) + qty
      const newAvg = (Number(existing.avg_buy_price) * Number(existing.quantity) + total) / newQty
      await supabase
        .from('virtual_holdings')
        .update({
          quantity: newQty,
          avg_buy_price: Math.round(newAvg * 100) / 100,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
    } else {
      await supabase.from('virtual_holdings').insert({
        user_id: PERSONAL_USER_ID,
        ticker,
        market: market || 'US',
        company_name: companyName || ticker,
        quantity: qty,
        avg_buy_price: px,
      })
    }

    // 거래 내역 기록 + 예수금 차감
    await supabase.from('virtual_transactions').insert({
      user_id: PERSONAL_USER_ID,
      ticker,
      market: market || 'US',
      company_name: companyName || ticker,
      transaction_type: '매수',
      quantity: qty,
      price: px,
      total_amount: total,
    })

    await supabase
      .from('profiles')
      .update({ virtual_balance: balance - total })
      .eq('id', PERSONAL_USER_ID)

    return NextResponse.json({ success: true, message: `${ticker} ${qty}주를 매수했습니다.` })
  } catch (e) {
    console.error('매수 처리 오류:', e)
    return NextResponse.json({ error: '매수 처리 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
