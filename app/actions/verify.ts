'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { ActionResult } from '@/lib/types'

export async function submitVerification(
  drawResultId: string,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Not authenticated' }

  const file = formData.get('proof') as File
  if (!file || file.size === 0) return { success: false, error: 'Please select a file' }

  // 1. Upload to Supabase Storage
  const fileExt = file.name.split('.').pop()
  const fileName = `${user.id}/${drawResultId}-${Date.now()}.${fileExt}`
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('verification-proofs')
    .upload(fileName, file)

  if (uploadError) {
    console.error('Upload error:', uploadError)
    return { success: false, error: 'Failed to upload proof image.' }
  }

  // 2. Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('verification-proofs')
    .getPublicUrl(fileName)

  // 3. Create submission record
  const { error: dbError } = await supabase
    .from('verification_submissions')
    .insert({
      draw_result_id: drawResultId,
      user_id: user.id,
      proof_url: publicUrl,
      status: 'pending',
    })

  if (dbError) {
    return { success: false, error: 'Failed to save submission. Please try again.' }
  }

  revalidatePath('/dashboard/winnings')
  redirect('/dashboard/winnings')
}
