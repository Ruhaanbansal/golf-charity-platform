'use client'

import { useActionState, useTransition } from 'react'
import { adminCreateCharity, adminToggleCharity } from '@/app/actions/admin'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCurrencyRaw } from '@/lib/utils'
import type { ActionResult, Charity } from '@/lib/types'

const initial: ActionResult = { success: true, data: undefined }

export default function CharitiesClient({ charities }: { charities: Charity[] }) {
  const [state, action] = useActionState(adminCreateCharity, initial)
  const [isPending, startTransition] = useTransition()

  return (
    <div className="space-y-8">
      {/* Add charity form */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-5">Add charity partner</h2>
        {state && !state.success && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
            <p className="text-red-400 text-sm">{state.error}</p>
          </div>
        )}
        <form action={(fd) => startTransition(() => action(fd))} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Charity name</label>
              <input name="name" type="text" required placeholder="e.g. Sport Relief"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder-gray-600" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Website (optional)</label>
              <input name="website" type="url" placeholder="https://..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder-gray-600" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Description</label>
            <textarea name="description" required rows={3} placeholder="What does this charity do?"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder-gray-600 resize-none" />
          </div>
          <Button type="submit" loading={isPending} size="md">
            Add charity
          </Button>
        </form>
      </div>

      {/* Charity table */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left text-gray-500 font-medium px-6 py-4">Charity</th>
              <th className="text-left text-gray-500 font-medium px-6 py-4 hidden md:table-cell">Total raised</th>
              <th className="text-left text-gray-500 font-medium px-6 py-4">Status</th>
              <th className="text-left text-gray-500 font-medium px-6 py-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {charities.map((charity) => (
              <tr key={charity.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                <td className="px-6 py-4">
                  <p className="text-white font-medium">{charity.name}</p>
                  {charity.website && (
                    <a href={charity.website} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-gray-600 hover:text-green-400 transition-colors">
                      {charity.website}
                    </a>
                  )}
                </td>
                <td className="px-6 py-4 hidden md:table-cell">
                  <span className="text-green-400 font-semibold">{formatCurrencyRaw(charity.total_raised)}</span>
                </td>
                <td className="px-6 py-4">
                  <Badge variant={charity.is_active ? 'active' : 'inactive'}>
                    {charity.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => adminToggleCharity(charity.id, !charity.is_active)}
                    className={`text-xs font-medium transition-colors ${charity.is_active ? 'text-red-400 hover:text-red-300' : 'text-green-400 hover:text-green-300'}`}
                  >
                    {charity.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
