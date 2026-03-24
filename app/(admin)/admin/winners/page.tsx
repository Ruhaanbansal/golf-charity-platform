import { createAdminClient } from '@/lib/supabase/admin'
import WinnersClient from './WinnersClient'

export const metadata = { title: 'Admin Winners | GolfGive' }

export default async function AdminWinnersPage() {
  const supabase = createAdminClient()
  const { data: submissions } = await supabase
    .from('verification_submissions')
    .select(`
      *,
      profile:profiles(full_name),
      draw_result:draw_results(prize_tier, prize_amount, draw:draws(draw_month, draw_year))
    `)
    .order('submitted_at', { ascending: false })
    .limit(50)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Winner Verification</h1>
        <p className="text-gray-500 text-sm">Review proof submissions and approve or reject winners.</p>
      </div>
      <WinnersClient submissions={submissions ?? []} />
    </div>
  )
}
