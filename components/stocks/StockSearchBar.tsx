'use client'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Loader2 } from 'lucide-react'

interface SearchResult {
  ticker: string
  name: string
  market: 'US' | 'KR'
  region?: string
}

export function StockSearchBar() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const handleChange = (value: string) => {
    setQuery(value)
    clearTimeout(debounceRef.current)
    if (value.trim().length < 1) {
      setResults([])
      setOpen(false)
      return
    }
    setLoading(true)
    setOpen(true)
    debounceRef.current = setTimeout(() => {
      fetch(`/api/stocks/search?q=${encodeURIComponent(value.trim())}`)
        .then((r) => r.json())
        .then((res) => setResults(res.results ?? []))
        .catch(() => setResults([]))
        .finally(() => setLoading(false))
    }, 400)
  }

  const goTo = (ticker: string) => {
    setOpen(false)
    setQuery('')
    router.push(`/stocks/${encodeURIComponent(ticker)}`)
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 h-12 focus-within:border-blue-500 transition-colors">
        <Search size={18} className="text-slate-500" />
        <input
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => query && setOpen(true)}
          placeholder="종목명 또는 티커 검색 (예: 삼성전자, AAPL)"
          className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
        {loading && <Loader2 size={16} className="animate-spin text-slate-500" />}
      </div>

      {open && (
        <div className="absolute z-30 mt-2 w-full rounded-xl border border-slate-700 bg-slate-900 shadow-xl overflow-hidden">
          {loading && results.length === 0 ? (
            <div className="p-4 text-sm text-slate-500 text-center">검색 중…</div>
          ) : results.length === 0 ? (
            <div className="p-4 text-sm text-slate-500 text-center">검색 결과가 없습니다.</div>
          ) : (
            <ul className="max-h-80 overflow-y-auto divide-y divide-slate-800">
              {results.map((r) => (
                <li key={r.ticker}>
                  <button
                    onClick={() => goTo(r.ticker)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-800 transition-colors"
                  >
                    <span className="text-xs">{r.market === 'US' ? '🇺🇸' : '🇰🇷'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white">{r.name}</p>
                      <p className="text-xs text-slate-500">{r.ticker}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
