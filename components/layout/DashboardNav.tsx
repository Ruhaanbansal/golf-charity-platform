'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { signOut } from '@/app/actions/auth'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { useState } from 'react'

interface NavProfile {
  full_name: string
  subscription_status: string
  subscription_plan: string | null
  role: string
}

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: '📊' },
  { href: '/dashboard/scores', label: 'My Scores', icon: '⛳' },
  { href: '/dashboard/charity', label: 'My Charity', icon: '❤️' },
  { href: '/dashboard/draws', label: 'Draws', icon: '🎯' },
  { href: '/dashboard/winnings', label: 'Winnings', icon: '🏆' },
]

export default function DashboardNav({ profile }: { profile: NavProfile }) {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  async function handleSignOut() {
    setSigningOut(true)
    await signOut()
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="text-white font-bold text-xl tracking-tight flex-shrink-0">
          Golf<span className="text-green-400">Give</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm transition-colors',
                  isActive
                    ? 'text-white bg-white/10'
                    : 'text-gray-500 hover:text-white hover:bg-white/5'
                )}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            )
          })}
          {profile.role === 'admin' && (
            <Link
              href="/admin"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm text-purple-400 hover:bg-purple-500/10 transition-colors"
            >
              <span>🛠️</span>
              <span>Admin</span>
            </Link>
          )}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <Badge variant={profile.subscription_status === 'active' ? 'active' : 'inactive'}>
            {profile.subscription_status === 'active' ? '● Active' : '● Inactive'}
          </Badge>
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="hidden md:block text-gray-500 hover:text-white text-sm transition-colors"
          >
            {signingOut ? 'Signing out...' : 'Sign out'}
          </button>
          <button
            className="md:hidden text-white"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
              {menuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-black border-t border-white/10 px-4 py-4 flex flex-col gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className={cn(
                'flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-colors',
                pathname === item.href
                  ? 'text-white bg-white/10'
                  : 'text-gray-500 hover:text-white'
              )}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
          {profile.role === 'admin' && (
            <Link href="/admin" className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-purple-400">
              <span>🛠️</span><span>Admin</span>
            </Link>
          )}
          <button
            onClick={handleSignOut}
            className="text-left px-3 py-2.5 text-sm text-gray-500 hover:text-red-400 transition-colors mt-2"
          >
            Sign out
          </button>
        </div>
      )}
    </nav>
  )
}
