'use client'

import dynamic from 'next/dynamic'
import { Skeleton } from '@/components/ui/skeleton'
import { Award, TrendingUp, Users } from 'lucide-react'

const RevenueChart = dynamic(() => import('@/components/admin/AnalyticsCharts').then(mod => mod.RevenueChart), {
  ssr: false,
  loading: () => <Skeleton className="h-[300px] w-full" />
})
const WinnerDistributionChart = dynamic(() => import('@/components/admin/AnalyticsCharts').then(mod => mod.WinnerDistributionChart), {
  ssr: false,
  loading: () => <Skeleton className="h-[300px] w-full" />
})
const ParticipationBarChart = dynamic(() => import('@/components/admin/AnalyticsCharts').then(mod => mod.ParticipationBarChart), {
  ssr: false,
  loading: () => <Skeleton className="h-[300px] w-full" />
})

interface AnalyticsDashboardProps {
  revenueData: any[]
  participationData: any[]
  winnerData: any[]
}

export function AnalyticsDashboard({ revenueData, participationData, winnerData }: AnalyticsDashboardProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-green-400" />
            <h2 className="text-white font-semibold">Revenue Growth</h2>
          </div>
          <p className="text-gray-500 text-xs mb-6">Monthly recurring revenue (GBP)</p>
          <RevenueChart data={revenueData} />
        </div>
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-blue-400" />
            <h2 className="text-white font-semibold">Score Entry Rate</h2>
          </div>
          <p className="text-gray-500 text-xs mb-6">% of users logging weekly scores</p>
          <ParticipationBarChart data={participationData} />
        </div>
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-4 h-4 text-yellow-400" />
          <h2 className="text-white font-semibold">Winner Distribution</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2">
            <WinnerDistributionChart data={winnerData} />
          </div>
          <div className="space-y-4">
            {winnerData.map((d, i) => (
              <div key={d.name} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ['#22c55e', '#eab308', '#3b82f6'][i] }} />
                  <span className="text-gray-400 text-sm">{d.name}</span>
                </div>
                <span className="text-white font-bold">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
