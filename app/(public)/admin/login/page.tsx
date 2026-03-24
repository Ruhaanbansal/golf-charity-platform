'use client'

import Link from 'next/link'
import { useActionState, useTransition } from 'react'
import { signIn } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import type { ActionResult } from '@/lib/types'

const initialState: ActionResult = { success: true, data: undefined }

export default function AdminLoginPage() {
  const [state, action] = useActionState(signIn, initialState)
  const [isPending, startTransition] = useTransition()

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-block text-2xl font-bold text-white">
            Golf<span className="text-green-400">Give</span>
          </Link>
          <div className="mt-2 inline-block px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20">
            <span className="text-purple-400 text-xs font-bold uppercase tracking-wider">Admin Portal</span>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl -mr-16 -mt-16" />
          
          <h1 className="text-xl font-bold text-white mb-6">Administrator Sign in</h1>

          {!state.success && (
            <div className="mb-5 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
              <p className="text-red-400 text-sm">{state.error}</p>
            </div>
          )}

          <form
            action={(formData) => startTransition(() => action(formData))}
            className="space-y-5"
          >
            <div>
              <label className="block text-sm text-gray-400 mb-2" htmlFor="email">
                Admin Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="admin@golfgive.com"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30 transition-colors text-sm"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm text-gray-400" htmlFor="password">
                  Password
                </label>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30 transition-colors text-sm"
              />
            </div>

            <Button
              type="submit"
              loading={isPending}
              className="w-full bg-purple-600 hover:bg-purple-500 text-white"
              size="lg"
            >
              Access Admin Panel
            </Button>
          </form>

          <p className="text-center text-gray-600 text-sm mt-6">
            Need an admin account?{' '}
            <Link href="/admin/signup" className="text-purple-400 hover:text-purple-300 font-medium">
              Register as admin
            </Link>
          </p>
        </div>
        
        <div className="text-center mt-8">
          <Link href="/login" className="text-gray-500 hover:text-white text-xs transition-colors">
            ← Back to User Login
          </Link>
        </div>
      </div>
    </div>
  )
}
