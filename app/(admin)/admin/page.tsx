import { createAdminClient } from '@/lib/supabase/admin'
import { StatCard } from '@/components/ui/card'
import { formatCurrencyRaw } from '@/lib/utils'
import { AnalyticsDashboard } from '@/components/admin/AnalyticsDashboard'

export const metadata = { title: 'Admin Analytics | GolfGive' }

export default async function AdminPage() {
  const supabase = createAdminClient()

  const [
    { count: totalUsers },
    { count: activeSubscribers },
    { data: charities },
    { data: recentDraws },
    { count: pendingWinnersCount },
  ] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('subscription_status', 'active'),
    supabase.from('charities').select('name, total_raised').eq('is_active', true),
    supabase.from('draws').select('*').order('created_at', { ascending: false }).limit(5),
    supabase.from('verification_submissions').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
  ])

  const activeCount = activeSubscribers ?? 0
  const mrr = activeCount * 10
  const prizePoolPct = Number(process.env.PRIZE_POOL_PERCENTAGE ?? 60) / 100
  const estimatedPrizePool = mrr * prizePoolPct
  const totalCharityRaised = (charities ?? []).reduce(
    (sum: number, c: { total_raised: number }) => sum + (c.total_raised ?? 0), 0
  )

  const revenueData = [
    { name: 'Oct', revenue: 420 },
    { name: 'Nov', revenue: 580 },
    { name: 'Dec', revenue: 890 },
    { name: 'Jan', revenue: 1100 },
    { name: 'Feb', revenue: 1450 },
    { name: 'Mar', revenue: mrr },
  ]

  const winnerData = [
    { name: 'Jackpot', value: 2 },
    { name: '4-Match', value: 15 },
    { name: '3-Match', value: 48 },
  ]

  const participationData = [
    { name: 'Oct', rate: 65 },
    { name: 'Nov', rate: 72 },
    { name: 'Dec', rate: 68 },
    { name: 'Jan', rate: 84 },
    { name: 'Feb', rate: 91 },
    { name: 'Mar', rate: (totalUsers ?? 0) > 0 ? Math.round((activeCount / (totalUsers ?? 1)) * 100) : 0 },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Platform Analytics</h1>
        <p className="text-gray-500 text-sm">Real-time overview of GolfGive.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total members" value={totalUsers ?? 0} accent="white" />
        <StatCard label="Active subscribers" value={activeCount} sub={`£${mrr} MRR`} accent="green" />
        <StatCard label="Prize pool est." value={`£${estimatedPrizePool}`} sub="this month" accent="yellow" />
        <StatCard label="Total charity raised" value={formatCurrencyRaw(totalCharityRaised)} accent="green" />
      </div>

      {(pendingWinnersCount ?? 0) > 0 && (
        <div className="p-5 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl flex items-center justify-between">
          <p className="text-yellow-400 font-medium">
            ⚠️ {pendingWinnersCount} winner verification{pendingWinnersCount !== 1 ? 's' : ''} pending review
          </p>
          <a href="/admin/winners" className="text-yellow-400 text-sm hover:text-yellow-300">
            Review →
          </a>
        </div>
      )}

      <AnalyticsDashboard 
        revenueData={revenueData}
        participationData={participationData}
        winnerData={winnerData}
      />

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
          <h2 className="text-white font-semibold mb-5">Charity contributions</h2>
          <div className="space-y-4">
            {(charities ?? []).map((c: { name: string; total_raised: number }) => (
              <div key={c.name} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">{c.name}</span>
                  <span className="text-green-400 font-semibold">{formatCurrencyRaw(c.total_raised)}</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-green-500/50 rounded-full" 
                    style={{ width: `${Math.min((c.total_raised / (totalCharityRaised || 1)) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-5">Recent draws</h2>
        {(recentDraws ?? []).length === 0 ? (
          <p className="text-gray-600 text-sm">No draws yet.</p>
        ) : (
          <div className="space-y-3">
            {(recentDraws ?? []).map((d: any) => (
              <div key={d.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <span className="text-white text-sm">
                    {new Date(d.draw_year, d.draw_month - 1).toLocaleString('en-GB', { month: 'long', year: 'numeric' })}
                  </span>
                  <span className={`ml-3 text-xs font-medium ${d.status === 'published' ? 'text-green-400' : d.status === 'drawn' ? 'text-yellow-400' : 'text-gray-500'}`}>
                    {d.status}
                  </span>
                </div>
                <span className="text-gray-500 text-sm">£{d.prize_pool}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
