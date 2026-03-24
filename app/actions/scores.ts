'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { ActionResult } from '@/lib/types'
import { rateLimit } from '@/lib/rate-limit'
import { headers } from 'next/headers'

const AddScoreSchema = z.object({
  score: z.coerce
    .number({ message: 'Score must be a number' })
    .int('Score must be a whole number')
    .min(1, 'Minimum score is 1')
    .max(45, 'Maximum score is 45'),
  played_at: z.string().min(1, 'Date is required'),
  notes: z.string().optional(),
})

export async function addScore(
  prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Not authenticated' }

  // Rate limit check
  const ip = (await headers()).get('x-forwarded-for') ?? '0.0.0.0'
  const { success: canAdd } = rateLimit(ip)
  if (!canAdd) return { success: false, error: 'Too many requests. Please try again later.' }

  const result = AddScoreSchema.safeParse({
    score: formData.get('score'),
    played_at: formData.get('played_at'),
    notes: formData.get('notes') || undefined,
  })

  if (!result.success) {
    return { success: false, error: result.error.issues[0].message }
  }

  const { error } = await supabase.from('scores').insert({
    user_id: user.id,
    score: result.data.score,
    played_at: result.data.played_at,
    notes: result.data.notes ?? null,
  })

  if (error) return { success: false, error: 'Failed to add score. Please try again.' }

  revalidatePath('/dashboard/scores')
  return { success: true, data: undefined }
}

export async function deleteScore(scoreId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Not authenticated' }

  const { error } = await supabase
    .from('scores')
    .delete()
    .eq('id', scoreId)
    .eq('user_id', user.id)

  if (error) return { success: false, error: 'Failed to delete score.' }

  revalidatePath('/dashboard/scores')
  return { success: true, data: undefined }
}
