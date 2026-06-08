'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, Briefcase, BarChart2, Settings } from 'lucide-react'
import { clsx } from 'clsx'

const navItems = [
  { href: '/', label: '홈', icon: Home },
  { href: '/stocks', label: '탐색', icon: Search },
  { href: '/portfolio', label: '포트폴리오', icon: Briefcase },
  { href: '/tracker', label: '성과', icon: BarChart2 },
  { href: '/settings', label: '설정', icon: Settings },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur border-t border-slate-800 md:hidden">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              'flex flex-col items-center gap-1 flex-1 py-2 rounded-lg transition-colors',
              pathname === href
                ? 'text-blue-400'
                : 'text-slate-500 hover:text-slate-300'
            )}
          >
            <Icon size={20} />
            <span className="text-xs">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}
