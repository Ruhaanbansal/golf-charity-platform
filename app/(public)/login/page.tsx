'use client'

import Link from 'next/link'
import { useActionState, useTransition } from 'react'
import { signIn } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import type { ActionResult } from '@/lib/types'

const initialState: ActionResult = { success: true, data: undefined }

export default function LoginPage() {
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
          <p className="text-gray-500 text-sm mt-2">Sign in to your account</p>
        </div>

        {/* Card */}
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8">
          <h1 className="text-xl font-bold text-white mb-6">Welcome back</h1>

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
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500/50 focus:ring-1 focus:ring-green-500/30 transition-colors text-sm"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm text-gray-400" htmlFor="password">
                  Password
                </label>
                <Link href="/forgot-password" className="text-xs text-green-400 hover:text-green-300">
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500/50 focus:ring-1 focus:ring-green-500/30 transition-colors text-sm"
              />
            </div>

            <Button
              type="submit"
              loading={isPending}
              className="w-full"
              size="lg"
            >
              Sign in
            </Button>
          </form>

          <p className="text-center text-gray-600 text-sm mt-6">
            New to GolfGive?{' '}
            <Link href="/signup" className="text-green-400 hover:text-green-300 font-medium">
              Create an account
            </Link>
          </p>
          
          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <Link href="/admin/login" className="text-gray-600 hover:text-purple-400 text-xs transition-colors">
              Are you an administrator? <span className="underline">Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
