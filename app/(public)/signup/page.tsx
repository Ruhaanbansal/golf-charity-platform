'use client'

import Link from 'next/link'
import { useActionState, useTransition } from 'react'
import { signUp } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import type { ActionResult } from '@/lib/types'

const initialState: ActionResult = { success: true, data: undefined }

export default function SignupPage() {
  const [state, action] = useActionState(signUp, initialState)
  const [isPending, startTransition] = useTransition()

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-block text-2xl font-bold text-white">
            Golf<span className="text-green-400">Give</span>
          </Link>
          <p className="text-gray-500 text-sm mt-2">
            Join 1,200+ golfers making a difference
          </p>
        </div>

        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8">
          <h1 className="text-xl font-bold text-white mb-2">Create your account</h1>
          <p className="text-gray-500 text-sm mb-6">
            You&apos;ll select your charity and subscription after signing up.
          </p>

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
              <label className="block text-sm text-gray-400 mb-2" htmlFor="full_name">
                Full name
              </label>
              <input
                id="full_name"
                name="full_name"
                type="text"
                required
                autoComplete="name"
                placeholder="James Henderson"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500/50 focus:ring-1 focus:ring-green-500/30 transition-colors text-sm"
              />
            </div>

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
              <label className="block text-sm text-gray-400 mb-2" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500/50 focus:ring-1 focus:ring-green-500/30 transition-colors text-sm"
              />
            </div>

            <Button
              type="submit"
              loading={isPending}
              className="w-full"
              size="lg"
            >
              Create account — free to join
            </Button>
          </form>

          <p className="text-center text-gray-600 text-xs mt-6 leading-relaxed">
            By creating an account you agree to our{' '}
            <Link href="/terms" className="text-gray-400 hover:text-white">Terms of Service</Link>{' '}
            and{' '}
            <Link href="/privacy" className="text-gray-400 hover:text-white">Privacy Policy</Link>.
          </p>

          <p className="text-center text-gray-600 text-sm mt-4">
            Already have an account?{' '}
            <Link href="/login" className="text-green-400 hover:text-green-300 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
