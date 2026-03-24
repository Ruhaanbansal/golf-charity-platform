'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { ParticipationBarChart } from './AnalyticsCharts'
import { formatCurrencyRaw } from '@/lib/utils'

export default function DrawSimulator({ drawId }: { drawId: string }) {
  const [isPending, startTransition] = useTransition()
  const [iterations, setIterations] = useState(100)
  const [results, setResults] = useState<any[] | null>(null)

  async function handleSimulate() {
    startTransition(async () => {
      // We'll call a server action for this
      const { simulateBatch } = await import('@/app/actions/admin')
      const data = await simulateBatch(drawId, iterations)
      if (data) {
        setResults(data)
      }
    })
  }

  const stats = results ? {
    avgJackpots: results.filter(r => r.jackpot > 0).length / results.length * 100,
    avg4Match: results.reduce((acc, r) => acc + r['4match'], 0) / results.length,
    avg3Match: results.reduce((acc, r) => acc + r['3match'], 0) / results.length,
    rolloverProb: results.filter(r => r.jackpot === 0).length / results.length * 100
  } : null

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
        <div className="flex-1">
          <label className="text-xs text-gray-500 font-bold uppercase block mb-1">Iterations</label>
          <input 
            type="number" 
            value={iterations} 
            onChange={(e) => setIterations(Number(e.target.value))}
            className="bg-transparent text-white font-medium border-none outline-none w-full"
            placeholder="100"
          />
        </div>
        <Button onClick={handleSimulate} loading={isPending} variant="secondary">
          Run Simulation
        </Button>
      </div>

      {results && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-4">Simulation Insights</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-sm">Jackpot Probability</span>
                <span className="text-green-400 font-bold">{stats.avgJackpots.toFixed(1)}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-sm">Rollover Probability</span>
                <span className="text-yellow-400 font-bold">{stats.rolloverProb.toFixed(1)}%</span>
              </div>
              <div className="flex items-center justify-between border-t border-white/5 pt-4">
                <span className="text-gray-400 text-sm">Avg. 4-Match Winners</span>
                <span className="text-white font-bold">{stats.avg4Match.toFixed(1)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-sm">Avg. 3-Match Winners</span>
                <span className="text-white font-bold">{stats.avg3Match.toFixed(1)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-4">Outcome Distribution</h3>
            <ParticipationBarChart data={results.slice(0, 10).map((r, i) => ({
              name: `D${i+1}`,
              rate: r['3match'] + r['4match'] + (r.jackpot * 10) // Weighted for visualization
            }))} />
            <p className="text-center text-[10px] text-gray-600 mt-2">Sample of 10 simulation runs (winner density)</p>
          </div>
        </div>
      )}
    </div>
  )
}
