import { MarketSummary } from '@/components/home/MarketSummary'
import { TopRecommendations } from '@/components/home/TopRecommendations'
import { PortfolioMini } from '@/components/home/PortfolioMini'

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">오늘의 시장</h1>
        <p className="text-slate-400 text-sm mt-1">
          {new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
        </p>
      </div>
      <MarketSummary />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TopRecommendations />
        </div>
        <div>
          <PortfolioMini />
        </div>
      </div>
    </div>
  )
}
