import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { StatCard } from '@/components/ui/card'
import { formatDate, formatMonth, formatCurrencyRaw, matchLabel } from '@/lib/utils'
import { EmptyState } from '@/components/ui/skeleton'
import { Trophy, CircleDashed, LayoutDashboard } from 'lucide-react'

export const metadata = { title: 'Dashboard | GolfGive' }

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    { data: profile },
    { data: scores },
    { data: latestDraw },
    { data: recentWins },
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select('*, charity:charities(name)')
      .eq('id', user.id)
      .single(),
    supabase
      .from('scores')
      .select('*')
      .eq('user_id', user.id)
      .order('played_at', { ascending: false })
      .limit(5),
    supabase
      .from('draws')
      .select('*')
      .eq('status', 'published')
      .order('draw_year', { ascending: false })
      .order('draw_month', { ascending: false })
      .limit(1)
      .single(),
    supabase
      .from('draw_results')
      .select('*, draw:draws(draw_month, draw_year)')
      .eq('user_id', user.id)
      .not('prize_tier', 'is', null)
      .order('created_at', { ascending: false })
      .limit(3),
  ])

  const isActive = profile?.subscription_status === 'active'
  const myResult = latestDraw
    ? await supabase
        .from('draw_results')
        .select('*')
        .eq('draw_id', latestDraw.id)
        .eq('user_id', user.id)
        .single()
    : null

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {profile?.full_name?.split(' ')[0] ?? 'Golfer'} 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Here&apos;s your GolfGive overview.
          </p>
        </div>
        {!isActive && (
          <Link
            href="/subscribe"
            className="inline-block bg-green-500 hover:bg-green-400 text-black font-semibold text-sm px-5 py-2.5 rounded-full transition-all"
          >
            Activate subscription
          </Link>
        )}
      </div>

      {/* Subscription banner if not active */}
      {!isActive && (
        <div className="p-5 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl">
          <p className="text-yellow-400 font-medium text-sm">
            ⚠️ Your subscription is not active. Subscribe to enter monthly draws.
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Subscription"
          value={isActive ? 'Active' : 'Inactive'}
          sub={profile?.subscription_plan ?? ''}
          accent={isActive ? 'green' : 'white'}
        />
        <StatCard
          label="Scores logged"
          value={scores?.length ?? 0}
          sub="of 5 max"
          accent="white"
        />
        <StatCard
          label="Charity"
          value={(profile?.charity as { name?: string })?.name ?? 'Not selected'}
          sub={`${profile?.charity_percentage ?? 10}% contribution`}
          accent="green"
        />
        <StatCard
          label="Wins"
          value={recentWins?.length ?? 0}
          sub="total prize wins"
          accent="yellow"
        />
      </div>

      {/* Latest draw result */}
      {latestDraw && (
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-white font-bold">Latest Draw — {formatMonth(latestDraw.draw_month, latestDraw.draw_year)}</h2>
            <Link href="/dashboard/draws" className="text-green-400 text-sm hover:text-green-300">
              View all →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            {(latestDraw.drawn_numbers ?? []).map((n: number) => (
              <div
                key={n}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                  myResult?.data?.matched_count && scores?.some((s: {score: number}) => s.score === n)
                    ? 'bg-green-500 border-green-400 text-black'
                    : 'bg-white/10 border-white/20 text-gray-300'
                }`}
              >
                {n}
              </div>
            ))}
          </div>
          {myResult?.data ? (
            <p className="text-gray-400 text-sm">
              You matched{' '}
              <span className="text-white font-bold">{myResult.data.matched_count}</span> number{myResult.data.matched_count !== 1 ? 's' : ''}.
              {myResult.data.prize_tier && (
                <span className="ml-2 text-green-400 font-medium">
                  🎉 {matchLabel(myResult.data.matched_count)} — {formatCurrencyRaw(myResult.data.prize_amount ?? 0)}!
                </span>
              )}
            </p>
          ) : (
            <p className="text-gray-600 text-sm">No draw result recorded for you.</p>
          )}
        </div>
      )}

      {/* Recent scores */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-bold">My Scores</h2>
          <Link href="/dashboard/scores" className="text-green-400 text-sm hover:text-green-300">
            Manage →
          </Link>
        </div>
        {scores && scores.length > 0 ? (
          <div className="space-y-2">
            {scores.map((s: { id: string; score: number; played_at: string }) => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <span className="text-gray-400 text-sm">{formatDate(s.played_at)}</span>
                <span className="text-white font-bold text-lg">{s.score}</span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState 
            title="No scores logged"
            description="Log your Stableford scores to enter the monthly draw."
            icon={CircleDashed}
            action={
              <Link href="/dashboard/scores" className="bg-white/10 hover:bg-white/20 text-white text-xs px-4 py-2 rounded-full transition-all">
                Add your first score
              </Link>
            }
          />
        )}
      </div>
    </div>
  )
}
