'use client'

import { useActionState, useTransition, useState, useOptimistic } from 'react'
import { updateCharity } from '@/app/actions/profile'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import confetti from 'canvas-confetti'
import type { ActionResult, Charity } from '@/lib/types'
import { formatCurrencyRaw } from '@/lib/utils'

interface CharityClientProps {
  charities: Charity[]
  currentCharityId: string | null
  currentPercentage: number
}

const initial: ActionResult = { success: true, data: undefined }

export default function CharityClient({
  charities,
  currentCharityId,
  currentPercentage,
}: CharityClientProps) {
  const [realCharityId, setRealCharityId] = useState(currentCharityId)
  const [realPercentage, setRealPercentage] = useState(currentPercentage)
  const [tempPercentage, setTempPercentage] = useState(currentPercentage)

  const [optimisticCharityId, setOptimisticCharityId] = useOptimistic(realCharityId)
  const [optimisticPercentage, setOptimisticPercentage] = useOptimistic(realPercentage)

  const [state, action] = useActionState(
    async (prevState: ActionResult, formData: FormData) => {
      const charId = formData.get('charity_id') as string
      const pct = Number(formData.get('charity_percentage'))

      setOptimisticCharityId(charId)
      setOptimisticPercentage(pct)

      const result = await updateCharity(prevState, formData)
      if (result.success) {
        confetti({
          particleCount: 80,
          spread: 50,
          origin: { y: 0.8 },
          colors: ['#22c55e', '#ffffff']
        })
        setRealCharityId(charId)
        setRealPercentage(pct)
      }
      return result
    },
    initial
  )
  const [isPending, startTransition] = useTransition()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">My Charity</h1>
        <p className="text-gray-500 text-sm">
          Choose which charity receives a portion of your subscription. Minimum 10%.
        </p>
      </div>

      {state && !state.success && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
          <p className="text-red-400 text-sm">{state.error}</p>
        </div>
      )}
      {state && state.success && (
        <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
          <p className="text-green-400 text-sm">✓ Charity preference saved.</p>
        </div>
      )}

      <form
        action={(formData) => startTransition(() => action(formData))}
        className="space-y-6"
      >
        {/* Charities grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {charities.map((charity) => (
            <label
              key={charity.id}
              className={cn(
                "relative flex items-start gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300",
                optimisticCharityId === charity.id
                  ? 'border-green-500 bg-green-500/10 shadow-[0_0_20px_rgba(34,197,94,0.05)]'
                  : 'border-white/5 bg-white/[0.01] hover:border-white/20'
              )}
            >
              <input
                type="radio"
                name="charity_id"
                value={charity.id}
                defaultChecked={currentCharityId === charity.id}
                className="sr-only"
              />
              <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <span className="text-green-400">❤️</span>
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{charity.name}</p>
                <p className="text-gray-500 text-xs line-clamp-2 mt-0.5">{charity.description}</p>
                <p className="text-gray-600 text-xs mt-1.5">
                  {formatCurrencyRaw(charity.total_raised)} raised via GolfGive
                </p>
              </div>
            </label>
          ))}
        </div>

        {/* Contribution percentage */}
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
          <h2 className="text-white font-semibold mb-4">Contribution percentage</h2>
          <div className="flex items-center gap-4 mb-4">
            <input
              name="charity_percentage"
              type="range"
              min={10}
              max={100}
              step={5}
              value={tempPercentage}
              onChange={(e) => setTempPercentage(Number(e.target.value))}
              className="flex-1 accent-green-500 h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-green-400 font-bold w-12 text-right">
              {tempPercentage}%
            </span>
          </div>
          <p className="text-gray-600 text-xs">
            This percentage of your subscription goes directly to your chosen charity. The minimum is 10%.
          </p>
        </div>

        <Button type="submit" loading={isPending} size="lg">
          Save charity preference
        </Button>
      </form>
    </div>
  )
}
