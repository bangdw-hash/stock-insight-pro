import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { PERSONAL_USER_ID } from '@/lib/personal'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/portfolio/sell  { ticker, quantity, price }
export async function POST(req: NextRequest) {
  try {
    const supabase = createAdminClient()
    const { ticker, quantity, price } = await req.json()
    const qty = Number(quantity)
    const px = Number(price)

    if (!ticker || !qty || qty <= 0 || !px || px <= 0) {
      return NextResponse.json({ error: '매도 정보가 올바르지 않습니다.' }, { status: 400 })
    }

    const { data: holding } = await supabase
      .from('virtual_holdings')
      .select('*')
      .eq('user_id', PERSONAL_USER_ID)
      .eq('ticker', ticker)
      .maybeSingle()

    if (!holding) {
      return NextResponse.json({ error: '보유하지 않은 종목입니다.' }, { status: 400 })
    }
    if (Number(holding.quantity) < qty) {
      return NextResponse.json(
        { error: `보유 수량이 부족합니다. (보유 ${holding.quantity}주)` },
        { status: 400 }
      )
    }

    const total = qty * px
    const remaining = Number(holding.quantity) - qty

    if (remaining === 0) {
      await supabase.from('virtual_holdings').delete().eq('id', holding.id)
    } else {
      await supabase
        .from('virtual_holdings')
        .update({ quantity: remaining, updated_at: new Date().toISOString() })
        .eq('id', holding.id)
    }

    await supabase.from('virtual_transactions').insert({
      user_id: PERSONAL_USER_ID,
      ticker,
      market: holding.market,
      company_name: holding.company_name,
      transaction_type: '매도',
      quantity: qty,
      price: px,
      total_amount: total,
    })

    const { data: profile } = await supabase
      .from('profiles')
      .select('virtual_balance')
      .eq('id', PERSONAL_USER_ID)
      .single()

    const balance = Number(profile?.virtual_balance ?? 0)
    await supabase
      .from('profiles')
      .update({ virtual_balance: balance + total })
      .eq('id', PERSONAL_USER_ID)

    return NextResponse.json({ success: true, message: `${ticker} ${qty}주를 매도했습니다.` })
  } catch (e) {
    console.error('매도 처리 오류:', e)
    return NextResponse.json({ error: '매도 처리 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
