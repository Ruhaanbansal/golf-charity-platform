'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { ActionResult } from '@/lib/types'

const UpdateProfileSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  handicap: z.coerce.number().min(0).max(54).optional(),
  currency: z.string().length(3).default('GBP'),
  timezone: z.string().min(1).default('UTC'),
})

const UpdateCharitySchema = z.object({
  charity_id: z.string().uuid('Invalid charity'),
  charity_percentage: z.coerce.number().min(10).max(100),
})

export async function updateProfile(
  prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Not authenticated' }

  const result = UpdateProfileSchema.safeParse({
    full_name: formData.get('full_name'),
    handicap: formData.get('handicap') || undefined,
    currency: formData.get('currency') || 'GBP',
    timezone: formData.get('timezone') || 'UTC',
  })
  if (!result.success) return { success: false, error: result.error.issues[0].message }

  const { error } = await supabase
    .from('profiles')
    .update(result.data)
    .eq('id', user.id)

  if (error) return { success: false, error: 'Failed to update profile.' }

  revalidatePath('/dashboard')
  return { success: true, data: undefined }
}

export async function updateCharity(
  prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Not authenticated' }

  const result = UpdateCharitySchema.safeParse({
    charity_id: formData.get('charity_id'),
    charity_percentage: formData.get('charity_percentage'),
  })
  if (!result.success) return { success: false, error: result.error.issues[0].message }

  const { error } = await supabase
    .from('profiles')
    .update(result.data)
    .eq('id', user.id)

  if (error) return { success: false, error: 'Failed to update charity preference.' }

  revalidatePath('/dashboard/charity')
  return { success: true, data: undefined }
}
