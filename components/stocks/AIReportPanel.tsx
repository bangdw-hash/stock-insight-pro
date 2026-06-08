'use client'
import { Sparkles, Loader2 } from 'lucide-react'

interface AIReportPanelProps {
  report: string | null
  loading?: boolean
  onGenerate?: () => void
}

export function AIReportPanel({ report, loading, onGenerate }: AIReportPanelProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/50 p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-violet-400" />
          <h3 className="font-semibold text-white">AI 분석 리포트</h3>
        </div>
        <span className="text-xs text-slate-500">Claude Sonnet 기반</span>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-8 justify-center text-slate-500">
          <Loader2 className="animate-spin" size={18} />
          <span className="text-sm">AI가 리포트를 작성하고 있습니다…</span>
        </div>
      ) : report ? (
        <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{report}</p>
      ) : (
        <div className="py-8 text-center">
          <p className="text-sm text-slate-500 mb-3">아직 생성된 AI 리포트가 없습니다.</p>
          {onGenerate && (
            <button
              onClick={onGenerate}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 transition-colors"
            >
              <Sparkles size={16} />
              AI 리포트 생성하기
            </button>
          )}
        </div>
      )}

      <p className="text-xs text-slate-600 mt-4">
        ※ AI 분석 기반 참고 자료이며, 투자 손익에 대한 책임을 지지 않습니다.
      </p>
    </div>
  )
}
