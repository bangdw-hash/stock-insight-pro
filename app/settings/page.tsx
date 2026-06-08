'use client'
import { useEffect, useState } from 'react'
import { Loader2, Send, Save } from 'lucide-react'
import { clsx } from 'clsx'
import { Switch } from '@/components/ui/switch'

interface Settings {
  display_name: string
  notification_email: string
  telegram_chat_id: string
  notify_email: boolean
  notify_telegram: boolean
  notify_time: string
}

const EMPTY: Settings = {
  display_name: '',
  notification_email: '',
  telegram_chat_id: '',
  notify_email: true,
  notify_telegram: false,
  notify_time: '08:00',
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(EMPTY)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  useEffect(() => {
    fetch('/api/notify/settings')
      .then((r) => r.json())
      .then((res) => {
        if (res.settings) setSettings({ ...EMPTY, ...res.settings })
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const showToast = (type: 'error' | 'success', text: string) => {
    setToast({ type, text })
    setTimeout(() => setToast(null), 3000)
  }

  const save = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/notify/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      showToast('success', '설정이 저장되었습니다.')
    } catch (e: any) {
      showToast('error', e.message || '저장에 실패했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const sendTest = async () => {
    showToast('success', '테스트 알림을 발송하는 중입니다…')
    const res = await fetch('/api/notify/daily', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: settings.notify_email ? settings.notification_email : undefined,
        telegramChatId: settings.notify_telegram ? settings.telegram_chat_id : undefined,
      }),
    })
    const data = await res.json()
    if (res.ok) showToast('success', '테스트 알림을 발송했습니다.')
    else showToast('error', data.error || '발송에 실패했습니다. (먼저 추천 데이터가 있어야 합니다)')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="animate-spin text-slate-500" size={26} />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">설정</h1>
        <p className="text-slate-400 text-sm mt-1">알림 수신 방법과 시간을 설정합니다.</p>
      </div>

      {toast && (
        <div
          className={clsx(
            'rounded-lg px-4 py-3 text-sm',
            toast.type === 'error' ? 'bg-red-500/15 text-red-400' : 'bg-emerald-500/15 text-emerald-400'
          )}
        >
          {toast.text}
        </div>
      )}

      <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="font-semibold text-white mb-4">알림 설정</h2>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-slate-400">표시 이름</label>
            <input
              value={settings.display_name ?? ''}
              onChange={(e) => setSettings({ ...settings, display_name: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between py-2 border-t border-slate-800">
            <div>
              <p className="text-sm text-slate-200">이메일 알림</p>
              <p className="text-xs text-slate-500">매일 오전 추천 리포트를 이메일로 받습니다.</p>
            </div>
            <Switch
              checked={settings.notify_email}
              onCheckedChange={(v) => setSettings({ ...settings, notify_email: v })}
            />
          </div>
          <div>
            <label className="text-xs text-slate-400">알림 수신 이메일</label>
            <input
              value={settings.notification_email ?? ''}
              onChange={(e) => setSettings({ ...settings, notification_email: e.target.value })}
              placeholder="example@email.com"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between py-2 border-t border-slate-800">
            <div>
              <p className="text-sm text-slate-200">텔레그램 알림</p>
              <p className="text-xs text-slate-500">텔레그램 봇으로 추천 알림을 받습니다.</p>
            </div>
            <Switch
              checked={settings.notify_telegram}
              onCheckedChange={(v) => setSettings({ ...settings, notify_telegram: v })}
            />
          </div>
          <div>
            <label className="text-xs text-slate-400">텔레그램 Chat ID</label>
            <input
              value={settings.telegram_chat_id ?? ''}
              onChange={(e) => setSettings({ ...settings, telegram_chat_id: e.target.value })}
              placeholder="123456789"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400">알림 시간</label>
            <input
              type="time"
              value={settings.notify_time ?? '08:00'}
              onChange={(e) => setSettings({ ...settings, notify_time: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={save}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} 저장
            </button>
            <button
              onClick={sendTest}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700"
            >
              <Send size={15} /> 테스트 알림 발송
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="font-semibold text-white mb-2">실행 모드</h2>
        <p className="text-sm text-slate-400">
          이 앱은 <span className="text-slate-200">개인 단일 사용자 모드</span>로 동작합니다. 로그인 없이 바로 사용할 수 있으며, 모든 데이터는 본인의 Supabase 프로젝트에 안전하게 저장됩니다.
        </p>
      </section>
    </div>
  )
}
