'use client'
import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Loader2 } from 'lucide-react'
import { clsx } from 'clsx'

interface TradeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: '매수' | '매도'
  ticker: string
  market: 'US' | 'KR'
  companyName: string
  currentPrice?: number
  maxQuantity?: number // 매도 시 보유 수량
  onSuccess?: () => void
}

export function TradeModal({
  open,
  onOpenChange,
  mode,
  ticker,
  market,
  companyName,
  currentPrice,
  maxQuantity,
  onSuccess,
}: TradeModalProps) {
  const [quantity, setQuantity] = useState('1')
  const [price, setPrice] = useState(currentPrice ? String(currentPrice) : '')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  useEffect(() => {
    if (open) {
      setQuantity('1')
      setPrice(currentPrice ? String(currentPrice) : '')
      setMessage(null)
    }
  }, [open, currentPrice])

  const qty = Number(quantity) || 0
  const px = Number(price) || 0
  const total = qty * px

  const handleSubmit = async () => {
    setMessage(null)
    if (qty <= 0 || px <= 0) {
      setMessage({ type: 'error', text: '수량과 가격을 올바르게 입력하세요.' })
      return
    }
    if (mode === '매도' && maxQuantity != null && qty > maxQuantity) {
      setMessage({ type: 'error', text: `보유 수량(${maxQuantity}주)을 초과할 수 없습니다.` })
      return
    }

    setSubmitting(true)
    try {
      const endpoint = mode === '매수' ? '/api/portfolio/buy' : '/api/portfolio/sell'
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker, market, companyName, quantity: qty, price: px }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '거래에 실패했습니다.')

      setMessage({ type: 'success', text: data.message || '거래가 완료되었습니다.' })
      onSuccess?.()
      setTimeout(() => onOpenChange(false), 900)
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {ticker} {mode}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <div className="rounded-lg bg-slate-800/60 p-3">
            <p className="text-sm text-white font-medium">{companyName}</p>
            <p className="text-xs text-slate-400">
              {ticker} · {market === 'US' ? '미국' : '한국'}
              {maxQuantity != null && mode === '매도' && ` · 보유 ${maxQuantity}주`}
            </p>
          </div>

          <div>
            <label className="text-xs text-slate-400">수량 (주)</label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400">단가</label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg bg-slate-800/60 px-3 py-2.5">
            <span className="text-sm text-slate-400">{mode === '매수' ? '총 매수금액' : '총 매도금액'}</span>
            <span className="text-base font-bold text-white">{total.toLocaleString('ko-KR')}</span>
          </div>

          {message && (
            <p className={clsx('text-sm', message.type === 'error' ? 'text-red-400' : 'text-emerald-400')}>
              {message.text}
            </p>
          )}

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className={clsx(
              'w-full flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-60',
              mode === '매수' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'
            )}
          >
            {submitting && <Loader2 size={16} className="animate-spin" />}
            {mode} 주문
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
