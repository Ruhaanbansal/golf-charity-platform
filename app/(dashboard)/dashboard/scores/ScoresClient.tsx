'use client'

import { useActionState, useTransition, useState, useOptimistic } from 'react'
import { addScore, deleteScore } from '@/app/actions/scores'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import type { ActionResult, Score } from '@/lib/types'
import confetti from 'canvas-confetti'
import { cn } from '@/lib/utils'

interface ScoresClientProps {
  initialScores: Score[]
}

const initial: ActionResult = { success: true, data: undefined }

export default function ScoresClient({ initialScores }: ScoresClientProps) {
  const [realScores, setRealScores] = useState(initialScores)
  const [optimisticScores, addOptimisticScore] = useOptimistic(
    realScores,
    (state, newScore: Score) => {
      const next = [newScore, ...state]
      return next.slice(0, 5)
    }
  )

  const [state, action] = useActionState(
    async (prevState: ActionResult, formData: FormData) => {
      const score = Number(formData.get('score'))
      const played_at = formData.get('played_at') as string
      
      // Optimistic update
      addOptimisticScore({
        id: 'temp-' + Date.now(),
        user_id: '',
        score,
        played_at,
        notes: null,
        created_at: new Date().toISOString()
      })

      const result = await addScore(prevState, formData)
      if (result.success) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#22c55e', '#ffffff']
        })
        // In a real app, we'd fetch the new list or the new item ID
        // For now, we rely on the server action revalidating the path
        // but since we're using client state, we need to refresh locally too
        window.location.reload() 
      }
      return result
    },
    initial
  )
  const [isPending, startTransition] = useTransition()
  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">My Scores</h1>
        <p className="text-gray-500 text-sm">
          Track your last 5 Stableford scores. Adding a new one will automatically replace the oldest.
        </p>
      </div>

      {/* Add Score Form */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-5">Add a new score</h2>

        {state && !state.success && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
            <p className="text-red-400 text-sm">{state.error}</p>
          </div>
        )}
        {state && state.success && optimisticScores.length > 0 && (
          <div className="mb-4 p-3 rounded-xl bg-green-500/10 border border-green-500/20">
            <p className="text-green-400 text-sm">Score added successfully!</p>
          </div>
        )}

        <form
          action={(formData) => startTransition(() => action(formData))}
          className="flex flex-col sm:flex-row gap-4"
        >
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1.5">Stableford Score (1–45)</label>
            <input
              name="score"
              type="number"
              min={1}
              max={45}
              required
              placeholder="e.g. 38"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500/50 focus:ring-1 focus:ring-green-500/30 text-sm"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1.5">Date played</label>
            <input
              name="played_at"
              type="date"
              max={today}
              required
              defaultValue={today}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-green-500/50 focus:ring-1 focus:ring-green-500/30 text-sm"
            />
          </div>
          <div className="sm:self-end">
            <Button type="submit" loading={isPending} size="md">
              Add Score
            </Button>
          </div>
        </form>
      </div>

      {/* Score List */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold">Your last 5 scores</h2>
          <span className="text-gray-600 text-sm">{optimisticScores.length}/5</span>
        </div>

        {optimisticScores.length === 0 ? (
          <p className="text-gray-600 text-sm py-4 text-center">
            No scores yet. Add your first Stableford score above!
          </p>
        ) : (
          <div className="space-y-2">
            {optimisticScores.map((score, i) => (
              <div
                key={score.id}
                className={cn(
                  "flex items-center justify-between py-3 px-4 bg-white/[0.02] border border-white/5 rounded-xl transition-all duration-500",
                  score.id.toString().startsWith('temp-') && "opacity-50 scale-[0.98] border-green-500/30"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                    <span className="text-green-400 font-bold text-sm">{score.score}</span>
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{formatDate(score.played_at)}</p>
                    {i === optimisticScores.length - 1 && optimisticScores.length === 5 && (
                      <p className="text-gray-600 text-xs">Oldest — will be replaced next</p>
                    )}
                  </div>
                </div>
                <button
                  onClick={async () => {
                    const result = await deleteScore(score.id)
                    if (result.success) {
                      setRealScores(realScores.filter((s) => s.id !== score.id))
                    }
                  }}
                  className="text-gray-600 hover:text-red-400 transition-colors text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 bg-white/[0.02] border border-white/10 rounded-xl">
        <p className="text-gray-600 text-xs leading-relaxed">
          <span className="text-gray-400 font-medium">How scores work:</span> Each of your 5 scores becomes a lottery number in the monthly draw. The more numbers that match the drawn numbers, the bigger your prize.
        </p>
      </div>
    </div>
  )
}
