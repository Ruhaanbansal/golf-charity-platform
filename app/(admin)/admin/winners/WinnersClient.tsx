'use client'

import { useState } from 'react'
import { adminApproveWinner, adminRejectWinner } from '@/app/actions/admin'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatMonth, formatCurrencyRaw } from '@/lib/utils'

interface Submission {
  id: string
  status: string
  submitted_at: string
  proof_url: string
  admin_notes: string | null
  profile: { full_name: string | null } | null
  draw_result: {
    prize_tier: string | null
    prize_amount: number | null
    draw: { draw_month: number; draw_year: number } | null
  } | null
}

export default function WinnersClient({ submissions }: { submissions: Submission[] }) {
  const [feedback, setFeedback] = useState<Record<string, string>>({})
  const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({})

  async function approve(id: string) {
    const result = await adminApproveWinner(id)
    setFeedback((p) => ({ ...p, [id]: result.success ? '✓ Approved' : result.error }))
  }

  async function reject(id: string) {
    const result = await adminRejectWinner(id, rejectNotes[id])
    setFeedback((p) => ({ ...p, [id]: result.success ? '✓ Rejected' : result.error }))
  }

  const pending = submissions.filter((s) => s.status === 'pending')
  const reviewed = submissions.filter((s) => s.status !== 'pending')

  return (
    <div className="space-y-6">
      {/* Pending */}
      {pending.length === 0 ? (
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-10 text-center">
          <p className="text-gray-600">No pending verifications.</p>
        </div>
      ) : (
        pending.map((sub) => (
          <div key={sub.id} className="bg-white/[0.03] border border-yellow-500/20 rounded-2xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-white font-semibold">{sub.profile?.full_name ?? 'Unknown User'}</p>
                <p className="text-gray-600 text-sm">
                  {sub.draw_result?.draw
                    ? formatMonth(sub.draw_result.draw.draw_month, sub.draw_result.draw.draw_year)
                    : ''}{' '}
                  — {sub.draw_result?.prize_tier ?? ''}
                </p>
                {sub.draw_result?.prize_amount && (
                  <p className="text-yellow-400 font-bold mt-1">
                    {formatCurrencyRaw(sub.draw_result.prize_amount)}
                  </p>
                )}
              </div>
              <Badge variant="pending">Pending review</Badge>
            </div>

            {/* Proof image */}
            <a href={sub.proof_url} target="_blank" rel="noopener noreferrer"
              className="inline-block mb-4 text-green-400 text-sm hover:text-green-300 transition-colors">
              📎 View proof document →
            </a>

            {feedback[sub.id] ? (
              <p className="text-green-400 text-sm font-medium">{feedback[sub.id]}</p>
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Rejection notes (optional)"
                  value={rejectNotes[sub.id] ?? ''}
                  onChange={(e) => setRejectNotes((p) => ({ ...p, [sub.id]: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-red-500/30 placeholder-gray-600"
                />
                <div className="flex gap-3">
                  <Button size="sm" onClick={() => approve(sub.id)}>✓ Approve</Button>
                  <Button size="sm" variant="danger" onClick={() => reject(sub.id)}>✗ Reject</Button>
                </div>
              </div>
            )}
          </div>
        ))
      )}

      {/* Reviewed */}
      {reviewed.length > 0 && (
        <div>
          <h2 className="text-white font-semibold mb-3">Reviewed</h2>
          <div className="space-y-3">
            {reviewed.map((sub) => (
              <div key={sub.id} className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-xl">
                <div>
                  <p className="text-white text-sm font-medium">{sub.profile?.full_name ?? 'Unknown'}</p>
                  <p className="text-gray-600 text-xs">
                    {sub.draw_result?.draw ? formatMonth(sub.draw_result.draw.draw_month, sub.draw_result.draw.draw_year) : ''}
                  </p>
                </div>
                <Badge variant={sub.status === 'approved' ? 'active' : 'cancelled'}>
                  {sub.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
