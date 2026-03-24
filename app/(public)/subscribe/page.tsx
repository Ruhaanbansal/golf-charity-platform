'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PLANS } from '@/lib/stripe'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function SubscribePage() {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('monthly')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleSubscribe() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: selectedPlan }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (res.status === 401) { router.push('/login'); return }
        throw new Error(data.error ?? 'Something went wrong')
      }
      window.location.href = data.url
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to start checkout')
      setLoading(false)
    }
  }

  const saving = Math.round(100 - (PLANS.yearly.amount / (PLANS.monthly.amount * 12)) * 100)

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4 py-20">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-12">
          <Link href="/" className="inline-block text-2xl font-bold text-white mb-8">
            Golf<span className="text-green-400">Give</span>
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Choose your plan
          </h1>
          <p className="text-gray-400 text-lg">
            Play golf, win prizes, and support a charity you care about.
          </p>
        </div>

        {/* Plan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {/* Monthly */}
          <button
            onClick={() => setSelectedPlan('monthly')}
            className={`relative text-left rounded-2xl p-6 border-2 transition-all duration-200 ${
              selectedPlan === 'monthly'
                ? 'border-green-500 bg-green-500/10'
                : 'border-white/10 bg-white/[0.02] hover:border-white/20'
            }`}
          >
            {selectedPlan === 'monthly' && (
              <div className="absolute top-4 right-4 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                <svg className="w-3 h-3 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
            <p className="text-gray-400 text-sm font-medium mb-2">Monthly</p>
            <div className="flex items-baseline gap-1 mb-3">
              <span className="text-3xl font-bold text-white">£10</span>
              <span className="text-gray-500 text-sm">/month</span>
            </div>
            <ul className="space-y-1.5 text-sm text-gray-400">
              <li>✓ Enter monthly draws</li>
              <li>✓ Track up to 5 scores</li>
              <li>✓ 10%+ goes to charity</li>
              <li>✓ Cancel anytime</li>
            </ul>
          </button>

          {/* Yearly */}
          <button
            onClick={() => setSelectedPlan('yearly')}
            className={`relative text-left rounded-2xl p-6 border-2 transition-all duration-200 ${
              selectedPlan === 'yearly'
                ? 'border-green-500 bg-green-500/10'
                : 'border-white/10 bg-white/[0.02] hover:border-white/20'
            }`}
          >
            <div className="absolute -top-3 left-4 bg-yellow-400 text-black text-xs font-bold px-3 py-1 rounded-full">
              Save {saving}%
            </div>
            {selectedPlan === 'yearly' && (
              <div className="absolute top-4 right-4 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                <svg className="w-3 h-3 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
            <p className="text-gray-400 text-sm font-medium mb-2">Yearly</p>
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-3xl font-bold text-white">£8</span>
              <span className="text-gray-500 text-sm">/month</span>
            </div>
            <p className="text-gray-600 text-xs mb-3">Billed as £96/year</p>
            <ul className="space-y-1.5 text-sm text-gray-400">
              <li>✓ Everything in monthly</li>
              <li>✓ 2 months free</li>
              <li>✓ Priority draw entry</li>
              <li>✓ Exclusive yearly badge</li>
            </ul>
          </button>
        </div>

        {/* Charity note */}
        <div className="flex items-center gap-3 p-4 bg-white/[0.02] border border-white/10 rounded-xl mb-6">
          <div className="text-green-400 text-xl">❤️</div>
          <p className="text-gray-400 text-sm">
            A minimum of 10% of every subscription goes directly to your chosen charity. You&apos;ll choose your charity after subscribing.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* CTA */}
        <Button
          onClick={handleSubscribe}
          loading={loading}
          size="lg"
          className="w-full mb-4"
        >
          Subscribe — {selectedPlan === 'monthly' ? '£10/month' : '£96/year'}
        </Button>

        <p className="text-center text-gray-600 text-xs">
          Secure payment via Stripe · Cancel anytime · No setup fees
        </p>

        <p className="text-center mt-6">
          <Link href="/" className="text-gray-600 hover:text-gray-400 text-sm transition-colors">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  )
}
