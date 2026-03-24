'use client'

import { useState, useTransition } from 'react'
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { adminRunDraw, adminPublishDraw, adminSimulateDraw, adminCreateDraw } from '@/app/actions/admin'
import { formatMonth, formatCurrencyRaw } from '@/lib/utils'
import DrawSimulator from '@/components/admin/DrawSimulator'
import type { ActionResult, Draw } from '@/lib/types'

const initial: ActionResult = { success: true, data: undefined }

export default function DrawsClient({ draws }: { draws: Draw[] }) {
  const [actionState, createAction] = useActionState(adminCreateDraw, initial)
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<Record<string, string>>({})
  const now = new Date()

  async function runDraw(drawId: string) {
    const result = await adminRunDraw(drawId)
    setFeedback((prev) => ({ ...prev, [drawId]: result.success ? 'Draw run successfully!' : result.error }))
  }

  async function publishDraw(drawId: string) {
    const result = await adminPublishDraw(drawId)
    setFeedback((prev) => ({ ...prev, [drawId]: result.success ? 'Draw published!' : result.error }))
  }

  return (
    <div className="space-y-8">
      {/* Create draw */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-5">Create new draw</h2>
        {actionState && !actionState.success && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
            <p className="text-red-400 text-sm">{actionState.error}</p>
          </div>
        )}
        <form action={(fd) => startTransition(() => createAction(fd))} className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Month (1–12)</label>
            <input name="month" type="number" min={1} max={12} defaultValue={now.getMonth() + 1} required
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm w-24 focus:outline-none focus:border-green-500/50" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Year</label>
            <input name="year" type="number" min={2024} defaultValue={now.getFullYear()} required
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm w-28 focus:outline-none focus:border-green-500/50" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Prize Pool (£)</label>
            <input name="prize_pool" type="number" min={0} step={0.01} defaultValue={0} required
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm w-32 focus:outline-none focus:border-green-500/50" />
          </div>
          <Button type="submit" loading={isPending} size="md">
            Create Draw
          </Button>
        </form>
      </div>

      {/* Draws list */}
      <div className="space-y-3">
        {draws.map((draw) => (
          <div key={draw.id} className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
              <div>
                <h3 className="text-white font-semibold">
                  {formatMonth(draw.draw_month, draw.draw_year)}
                </h3>
                <p className="text-gray-600 text-xs mt-0.5">
                  Prize pool: £{draw.prize_pool}
                  {draw.rollover_amount > 0 && (
                    <span className="text-yellow-400 ml-2">+ £{draw.rollover_amount} rollover</span>
                  )}
                </p>
              </div>
              <Badge
                variant={
                  draw.status === 'published' ? 'active'
                  : draw.status === 'drawn' ? 'pending'
                  : draw.status === 'open' ? 'default'
                  : 'inactive'
                }
              >
                {draw.status}
              </Badge>
            </div>

            {draw.drawn_numbers && (
              <div className="flex flex-wrap gap-2 mb-4">
                {draw.drawn_numbers.map((n) => (
                  <div key={n} className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-xs font-bold text-white">
                    {n}
                  </div>
                ))}
              </div>
            )}

            {feedback[draw.id] && (
              <p className="text-green-400 text-sm mb-3">{feedback[draw.id]}</p>
            )}

            <div className="flex flex-wrap gap-2">
              {draw.status === 'open' && (
                <>
                  <Button size="sm" variant="secondary"
                    onClick={() => runDraw(draw.id)}>
                    🎯 Run Draw
                  </Button>
                  <Button size="sm" variant="ghost"
                    onClick={() => setFeedback((prev) => ({ ...prev, [`sim_${draw.id}`]: 'opening' }))}>
                    🔭 Open Simulator
                  </Button>
                </>
              )}
              {draw.status === 'drawn' && (
                <Button size="sm" onClick={() => publishDraw(draw.id)}>
                  📢 Publish Results
                </Button>
              )}
            </div>

            {feedback[`sim_${draw.id}`] === 'opening' && (
              <div className="mt-6 pt-6 border-t border-white/5 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-white text-sm font-semibold">Draw Simulator</h4>
                  <button onClick={() => setFeedback((prev) => {
                    const next = { ...prev }
                    delete next[`sim_${draw.id}`]
                    return next
                  })} className="text-gray-500 hover:text-white text-xs">Close</button>
                </div>
                <DrawSimulator drawId={draw.id} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
