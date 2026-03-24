import { createAdminClient } from '@/lib/supabase/admin'
import { Badge } from '@/components/ui/badge'
import { formatMonth, formatCurrencyRaw } from '@/lib/utils'
import DrawsClient from './DrawsClient'

export const metadata = { title: 'Admin Draws | GolfGive' }

export default async function AdminDrawsPage() {
  const supabase = createAdminClient()
  const { data: draws } = await supabase
    .from('draws')
    .select('*')
    .order('draw_year', { ascending: false })
    .order('draw_month', { ascending: false })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Draw Management</h1>
        <p className="text-gray-500 text-sm">Create, run, and publish monthly draws.</p>
      </div>

      <DrawsClient draws={draws ?? []} />
    </div>
  )
}
