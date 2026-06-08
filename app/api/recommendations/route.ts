import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/recommendations?limit=5&market=US
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const limit = Math.min(parseInt(searchParams.get('limit') || '20', 10), 100)
  const market = searchParams.get('market')

  try {
    const supabase = createAdminClient()
    let query = supabase
      .from('stock_recommendations')
      .select('*')
      .order('total_score', { ascending: false })
      .order('recommended_at', { ascending: false })
      .limit(limit)

    if (market === 'US' || market === 'KR') {
      query = query.eq('market', market)
    }

    const { data, error } = await query
    if (error) throw error

    return NextResponse.json({ recommendations: data ?? [] })
  } catch (e) {
    console.error('추천 목록 조회 오류:', e)
    return NextResponse.json({ recommendations: [], error: '추천 목록을 불러오지 못했습니다.' }, { status: 500 })
  }
}
