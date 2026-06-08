'use client'
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts'
import { clsx } from 'clsx'

interface AccuracyGaugeProps {
  label: string
  accuracy: number // 0~100
  success: number
  fail: number
  progress: number
}

export function AccuracyGauge({ label, accuracy, success, fail, progress }: AccuracyGaugeProps) {
  const color = accuracy >= 60 ? '#22c55e' : accuracy >= 40 ? '#f59e0b' : '#ef4444'
  const data = [{ name: label, value: accuracy, fill: color }]

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <h3 className="text-sm font-medium text-slate-300 text-center">{label} 적중률</h3>
      <div className="relative h-40">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            innerRadius="70%"
            outerRadius="100%"
            data={data}
            startAngle={210}
            endAngle={-30}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar dataKey="value" cornerRadius={8} background={{ fill: '#1e293b' }} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={clsx('text-3xl font-bold')} style={{ color }}>
            {accuracy.toFixed(1)}%
          </span>
          <span className="text-xs text-slate-500 mt-1">
            성공 {success} · 실패 {fail}
          </span>
        </div>
      </div>
      <p className="text-center text-xs text-slate-500">진행중 {progress}건</p>
    </div>
  )
}
