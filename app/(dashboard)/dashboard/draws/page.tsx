import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DrawBall } from '@/components/ui/draw-ball'
import { Badge } from '@/components/ui/badge'
import { formatMonth, formatCurrencyRaw, matchLabel } from '@/lib/utils'

export const metadata = { title: 'Draws | GolfGive' }

export default async function DrawsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: myScores } = await supabase
    .from('scores')
    .select('score')
    .eq('user_id', user.id)

  const myScoreNumbers = (myScores ?? []).map((s: { score: number }) => s.score)

  const { data: results } = await supabase
    .from('draw_results')
    .select('*, draw:draws(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(12)

  // Also get all published draws for context
  const { data: draws } = await supabase
    .from('draws')
    .select('*')
    .eq('status', 'published')
    .order('draw_year', { ascending: false })
    .order('draw_month', { ascending: false })
    .limit(6)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Monthly Draws</h1>
        <p className="text-gray-500 text-sm">
          Your draw history and results. Your current scores are entered in every upcoming draw.
        </p>
      </div>

      {/* Current scores reminder */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-4">Your current lottery numbers</h2>
        {myScoreNumbers.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {myScoreNumbers.map((n) => (
              <DrawBall key={n} number={n} size="md" />
            ))}
          </div>
        ) : (
          <p className="text-gray-600 text-sm">
            Add scores to get lottery numbers for the next draw.
          </p>
        )}
      </div>

      {/* Draw results */}
      <div className="space-y-4">
        <h2 className="text-white font-semibold">Draw history</h2>
        {(results ?? []).length === 0 ? (
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8 text-center">
            <p className="text-gray-600">No draws yet. Check back after the next monthly draw.</p>
          </div>
        ) : (
          (results ?? []).map((result: {
            id: string
            matched_count: number
            prize_tier: string | null
            prize_amount: number | null
            draw: {
              id: string
              draw_month: number
              draw_year: number
              drawn_numbers: number[]
              prize_pool: number
            }
          }) => (
            <div key={result.id} className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-medium">
                  {formatMonth(result.draw.draw_month, result.draw.draw_year)}
                </h3>
                {result.prize_tier ? (
                  <Badge variant={result.prize_tier === 'jackpot' ? 'jackpot' : 'active'}>
                    🏆 {matchLabel(result.matched_count)}
                  </Badge>
                ) : (
                  <Badge variant="inactive">{result.matched_count} matched</Badge>
                )}
              </div>

              {/* Drawn numbers */}
              <div className="flex flex-wrap gap-2 mb-3">
                {(result.draw.drawn_numbers ?? []).map((n: number) => (
                  <DrawBall
                    key={n}
                    number={n}
                    size="sm"
                    matched={myScoreNumbers.includes(n)}
                  />
                ))}
              </div>

              {result.prize_amount && (
                <p className="text-green-400 font-bold text-sm mt-3">
                  Prize: {formatCurrencyRaw(result.prize_amount)}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
