export function formatPrice(price: number, market: 'US' | 'KR' = 'US'): string {
  if (market === 'KR') {
    return price.toLocaleString('ko-KR') + '원'
  }
  return '$' + price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function formatChangePercent(pct: number): string {
  const sign = pct >= 0 ? '+' : ''
  return `${sign}${pct.toFixed(2)}%`
}

export function formatScore(score: number): string {
  return `${score}점`
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric', weekday: 'short',
  })
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleString('ko-KR', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  })
}

export function getRecommendationColor(type: string): string {
  if (type === '강력매수') return 'text-emerald-400'
  if (type === '매수') return 'text-green-400'
  if (type === '보유') return 'text-slate-400'
  if (type === '매도') return 'text-orange-400'
  if (type === '강력매도') return 'text-red-400'
  return 'text-slate-400'
}

export function getRecommendationBadgeColor(type: string): string {
  if (type === '강력매수') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  if (type === '매수') return 'bg-green-500/20 text-green-400 border-green-500/30'
  if (type === '보유') return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
  if (type === '매도') return 'bg-orange-500/20 text-orange-400 border-orange-500/30'
  if (type === '강력매도') return 'bg-red-500/20 text-red-400 border-red-500/30'
  return 'bg-slate-500/20 text-slate-400'
}

// 등락에 따른 색상 (상승 빨강/하락 파랑은 한국 관습이나, 본 서비스는 글로벌 관습인 상승 초록 사용)
export function getChangeColor(value: number): string {
  if (value > 0) return 'text-emerald-400'
  if (value < 0) return 'text-red-400'
  return 'text-slate-400'
}
