'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, Briefcase, BarChart2, Settings, X } from 'lucide-react'
import { clsx } from 'clsx'

const navItems = [
  { href: '/', label: '홈', icon: Home },
  { href: '/stocks', label: '종목 탐색', icon: Search },
  { href: '/portfolio', label: '가상 포트폴리오', icon: Briefcase },
  { href: '/tracker', label: '예측 성과', icon: BarChart2 },
  { href: '/settings', label: '설정', icon: Settings },
]

interface SidebarProps {
  open?: boolean
  onClose?: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname()

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={onClose}
        />
      )}
      <aside className={clsx(
        'fixed left-0 top-0 bottom-0 w-64 bg-slate-900 border-r border-slate-800 z-40 pt-16 transition-transform duration-200',
        'hidden md:block',
        open && '!block translate-x-0',
        !open && '-translate-x-full md:translate-x-0'
      )}>
        {open && (
          <button
            className="absolute top-4 right-4 p-1 rounded-lg hover:bg-slate-800 md:hidden"
            onClick={onClose}
            aria-label="메뉴 닫기"
          >
            <X size={18} />
          </button>
        )}
        <nav className="px-3 py-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                pathname === href
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>
      </aside>
    </>
  )
}
