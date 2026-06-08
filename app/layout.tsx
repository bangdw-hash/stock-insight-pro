import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/layout/Navbar'
import { BottomNav } from '@/components/layout/BottomNav'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '스톡인사이트 프로 | 주식 추천 & 분석',
  description: '미국·한국 주식 AI 추천, 기업 분석, 가상 투자, 예측 성과 추적 서비스',
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  themeColor: '#0f172a',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className={`${inter.className} bg-slate-950 text-slate-100 min-h-screen`}>
        <Navbar />
        <main className="pt-16 pb-20 md:pb-0 md:pl-64 min-h-screen">
          <div className="max-w-7xl mx-auto px-4 py-6">
            {children}
          </div>
        </main>
        <BottomNav />
      </body>
    </html>
  )
}
