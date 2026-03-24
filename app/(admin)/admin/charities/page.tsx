import { createAdminClient } from '@/lib/supabase/admin'
import { Badge } from '@/components/ui/badge'
import { formatCurrencyRaw, formatDate } from '@/lib/utils'
import CharitiesClient from './CharitiesClient'

export const metadata = { title: 'Admin Charities | GolfGive' }

export default async function AdminCharitiesPage() {
  const supabase = createAdminClient()
  const { data: charities } = await supabase
    .from('charities')
    .select('*')
    .order('name')

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Charity Management</h1>
        <p className="text-gray-500 text-sm">Add, edit, and manage charity partners.</p>
      </div>
      <CharitiesClient charities={charities ?? []} />
    </div>
  )
}
