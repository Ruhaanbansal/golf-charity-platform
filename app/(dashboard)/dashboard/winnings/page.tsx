import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { formatMonth, formatCurrencyRaw } from '@/lib/utils'

export const metadata = { title: 'Winnings | GolfGive' }

export default async function WinningsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: winnings } = await supabase
    .from('draw_results')
    .select('*, draw:draws(draw_month, draw_year), verification:verification_submissions(status, proof_url, submitted_at)')
    .eq('user_id', user.id)
    .not('prize_tier', 'is', null)
    .order('created_at', { ascending: false })

  const totalWon = (winnings ?? []).reduce(
    (sum: number, w: { prize_amount: number | null }) => sum + (w.prize_amount ?? 0),
    0
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">My Winnings</h1>
        <p className="text-gray-500 text-sm">Your prize history and verification status.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5">
          <p className="text-gray-500 text-sm mb-1">Total prizes won</p>
          <p className="text-2xl font-bold text-yellow-400">{formatCurrencyRaw(totalWon)}</p>
        </div>
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5">
          <p className="text-gray-500 text-sm mb-1">Prize wins</p>
          <p className="text-2xl font-bold text-white">{winnings?.length ?? 0}</p>
        </div>
      </div>

      {/* Winnings list */}
      {(winnings ?? []).length === 0 ? (
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-10 text-center">
          <p className="text-4xl mb-4">🎯</p>
          <p className="text-white font-semibold mb-2">No wins yet</p>
          <p className="text-gray-600 text-sm">Keep playing. Your turn is coming!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {(winnings ?? []).map((w: {
            id: string
            prize_tier: string
            prize_amount: number | null
            payment_status: string
            draw: { draw_month: number; draw_year: number }
            verification: Array<{ status: string; proof_url: string; submitted_at: string }> | null
          }) => {
            const verification = w.verification?.[0]
            return (
              <div key={w.id} className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-white font-semibold">
                      {formatMonth(w.draw.draw_month, w.draw.draw_year)} Draw
                    </p>
                    <p className="text-gray-500 text-sm">
                      {w.prize_tier === 'jackpot' ? '🏆 Jackpot' : w.prize_tier === '4match' ? '4 matches' : '3 matches'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-yellow-400 font-bold text-lg">
                      {formatCurrencyRaw(w.prize_amount ?? 0)}
                    </p>
                    <Badge variant={w.payment_status === 'paid' ? 'paid' : 'pending'}>
                      {w.payment_status === 'paid' ? 'Paid' : 'Pending'}
                    </Badge>
                  </div>
                </div>

                {/* Verification section */}
                {w.payment_status === 'pending' && (
                  <div className="mt-3 pt-4 border-t border-white/5">
                    {!verification ? (
                      <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                        <p className="text-yellow-400 text-sm font-medium mb-2">
                          ⚠️ Verification required
                        </p>
                        <p className="text-gray-500 text-xs mb-3">
                          Upload proof of your round (scorecard photo) to claim your prize.
                        </p>
                        <a
                          href={`/dashboard/winnings/${w.id}/verify`}
                          className="inline-block bg-yellow-400 hover:bg-yellow-300 text-black font-semibold text-xs px-4 py-2 rounded-full transition-colors"
                        >
                          Upload proof
                        </a>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 p-3 bg-white/[0.02] rounded-xl">
                        <Badge
                          variant={
                            verification.status === 'approved'
                              ? 'active'
                              : verification.status === 'rejected'
                              ? 'cancelled'
                              : 'pending'
                          }
                        >
                          Proof {verification.status}
                        </Badge>
                        <p className="text-gray-600 text-xs">
                          Submitted {new Date(verification.submitted_at).toLocaleDateString('en-GB')}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
