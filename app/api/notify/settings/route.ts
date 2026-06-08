import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { PERSONAL_USER_ID } from '@/lib/personal'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/notify/settings - 개인 알림 설정 조회
export async function GET() {
  try {
    const supabase = createAdminClient()
    const { data: profile } = await supabase
      .from('profiles')
      .select('display_name, notification_email, telegram_chat_id, notify_email, notify_telegram, notify_time, virtual_balance')
      .eq('id', PERSONAL_USER_ID)
      .single()

    return NextResponse.json({ settings: profile })
  } catch (e) {
    console.error('알림 설정 조회 오류:', e)
    return NextResponse.json({ error: '설정을 불러오지 못했습니다.' }, { status: 500 })
  }
}

// POST /api/notify/settings - 알림 설정 저장
export async function POST(req: NextRequest) {
  try {
    const supabase = createAdminClient()
    const body = await req.json()
    const patch: Record<string, any> = {}
    const allowed = [
      'display_name',
      'notification_email',
      'telegram_chat_id',
      'notify_email',
      'notify_telegram',
      'notify_time',
    ]
    for (const key of allowed) {
      if (key in body) patch[key] = body[key]
    }

    const { error } = await supabase.from('profiles').update(patch).eq('id', PERSONAL_USER_ID)
    if (error) throw error

    return NextResponse.json({ success: true, message: '알림 설정이 저장되었습니다.' })
  } catch (e) {
    console.error('알림 설정 저장 오류:', e)
    return NextResponse.json({ error: '설정 저장 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
