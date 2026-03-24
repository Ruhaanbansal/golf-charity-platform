import { createAdminClient } from '@/lib/supabase/admin'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'

export const metadata = { title: 'Admin Users | GolfGive' }

export default async function AdminUsersPage() {
  const supabase = createAdminClient()

  const { data: users } = await supabase
    .from('profiles')
    .select('*, charity:charities(name)')
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Users</h1>
          <p className="text-gray-500 text-sm">{users?.length ?? 0} total members</p>
        </div>
      </div>

      <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left text-gray-500 font-medium px-6 py-4">Member</th>
              <th className="text-left text-gray-500 font-medium px-6 py-4 hidden md:table-cell">Plan</th>
              <th className="text-left text-gray-500 font-medium px-6 py-4">Status</th>
              <th className="text-left text-gray-500 font-medium px-6 py-4 hidden lg:table-cell">Charity</th>
              <th className="text-left text-gray-500 font-medium px-6 py-4 hidden lg:table-cell">Joined</th>
            </tr>
          </thead>
          <tbody>
            {(users ?? []).map((user: {
              id: string
              full_name: string | null
              subscription_status: string
              subscription_plan: string | null
              role: string
              charity: { name: string } | null
              created_at: string
            }) => (
              <tr key={user.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-bold">
                        {(user.full_name ?? 'U')[0].toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-white font-medium">{user.full_name ?? 'Unknown'}</p>
                      {user.role === 'admin' && (
                        <span className="text-xs text-purple-400">admin</span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 hidden md:table-cell">
                  <span className="text-gray-400 capitalize">{user.subscription_plan ?? '—'}</span>
                </td>
                <td className="px-6 py-4">
                  <Badge
                    variant={
                      user.subscription_status === 'active'
                        ? 'active'
                        : user.subscription_status === 'cancelled'
                        ? 'cancelled'
                        : 'inactive'
                    }
                  >
                    {user.subscription_status}
                  </Badge>
                </td>
                <td className="px-6 py-4 hidden lg:table-cell">
                  <span className="text-gray-500 text-sm">{user.charity?.name ?? '—'}</span>
                </td>
                <td className="px-6 py-4 hidden lg:table-cell">
                  <span className="text-gray-600 text-sm">{formatDate(user.created_at)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
