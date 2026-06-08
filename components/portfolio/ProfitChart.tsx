'use client'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import type { Holding } from './HoldingsList'

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#ef4444', '#64748b']

export function ProfitChart({ holdings, cashBalance }: { holdings: Holding[]; cashBalance: number }) {
  const data = [
    ...holdings.map((h) => ({ name: h.ticker, value: Math.round(h.evalValue) })),
    { name: '예수금', value: Math.round(cashBalance) },
  ].filter((d) => d.value > 0)

  if (data.length === 0) {
    return null
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <h2 className="font-semibold text-white mb-4">자산 구성</h2>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={2}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="#0f172a" />
            ))}
          </Pie>
          <Tooltip
            formatter={(v: number) => `${v.toLocaleString('ko-KR')}원`}
            contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#e2e8f0' }}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, color: '#94a3b8' }}
            formatter={(value) => <span className="text-slate-300">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
