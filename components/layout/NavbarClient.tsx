'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { User } from '@supabase/supabase-js'

export default function NavbarClient({ 
  user, 
  role 
}: { 
  user: User | null;
  role: 'user' | 'admin' | null;
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-white font-bold text-xl tracking-tight">
          Golf<span className="text-green-400">Give</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/charities" className="text-gray-400 hover:text-white text-sm transition-colors">
            Charities
          </Link>
          <Link href="/how-it-works" className="text-gray-400 hover:text-white text-sm transition-colors">
            How it works
          </Link>
          
          {user ? (
            <>
              {role === 'admin' && (
                <Link href="/admin" className="text-yellow-400 hover:text-yellow-300 text-sm font-medium transition-colors">
                  Admin Panel
                </Link>
              )}
              <Link href="/dashboard" className="text-white hover:text-green-400 text-sm font-medium transition-colors">
                Dashboard
              </Link>
              <Link
                href="/dashboard"
                className="bg-white/5 border border-white/10 text-white text-xs px-4 py-2 rounded-full hover:bg-white/10 transition-colors"
              >
                My Account
              </Link>
              <button
                onClick={async () => {
                  const { signOut } = await import('@/app/actions/auth')
                  await signOut()
                }}
                className="text-gray-500 hover:text-red-400 text-xs transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/admin/login" className="text-gray-500 hover:text-purple-400 text-xs transition-colors">
                Admin Access
              </Link>
              <Link href="/login" className="text-gray-400 hover:text-white text-sm transition-colors">
                Sign in
              </Link>
              <Link
                href="/subscribe"
                className="bg-green-500 hover:bg-green-400 text-black font-semibold text-sm px-5 py-2.5 rounded-full transition-colors"
              >
                Join now
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden text-white"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen ? (
              <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round"/>
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round"/>
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-black border-t border-white/10 px-6 py-4 flex flex-col gap-4">
          <Link href="/charities" className="text-gray-400 text-sm">Charities</Link>
          <Link href="/how-it-works" className="text-gray-400 text-sm">How it works</Link>
          
          {user ? (
            <>
              {role === 'admin' && (
                <Link href="/admin" className="text-yellow-400 text-sm font-medium">Admin Panel</Link>
              )}
              <Link href="/dashboard" className="text-white text-sm font-medium">Dashboard</Link>
            </>
          ) : (
            <>
              <Link href="/login" className="text-gray-400 text-sm">Sign in</Link>
              <Link href="/subscribe" className="bg-green-500 text-black font-semibold text-sm px-5 py-2.5 rounded-full text-center">
                Join now
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
