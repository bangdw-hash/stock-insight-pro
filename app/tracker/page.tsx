'use client'
import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { AccuracyGauge } from '@/components/tracker/AccuracyGauge'
import { PredictionHistory, type PredictionRow } from '@/components/tracker/PredictionHistory'

interface TallyStat {
  success: number
  fail: number
  progress: number
  accuracy: number
}
interface Stats {
  total: number
  d1: TallyStat
  d5: TallyStat
  d20: TallyStat
}

export default function TrackerPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [history, setHistory] = useState<PredictionRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/tracker')
      .then((r) => r.json())
      .then((res) => {
        setStats(res.stats ?? null)
        setHistory(res.history ?? [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">예측 성과 추적</h1>
        <p className="text-slate-400 text-sm mt-1">
          추천 종목의 1일·5일·20일 후 성과를 추적하여 적중률을 측정합니다.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="animate-spin text-slate-500" size={26} />
        </div>
      ) : (
        <>
          {stats && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <AccuracyGauge label="1일" accuracy={stats.d1.accuracy} success={stats.d1.success} fail={stats.d1.fail} progress={stats.d1.progress} />
              <AccuracyGauge label="5일" accuracy={stats.d5.accuracy} success={stats.d5.success} fail={stats.d5.fail} progress={stats.d5.progress} />
              <AccuracyGauge label="20일" accuracy={stats.d20.accuracy} success={stats.d20.success} fail={stats.d20.fail} progress={stats.d20.progress} />
            </div>
          )}

          {stats && (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-400">
              총 <span className="text-white font-semibold">{stats.total}</span>건의 추천을 추적 중입니다.
            </div>
          )}

          <PredictionHistory rows={history} />
        </>
      )}
    </div>
  )
}
