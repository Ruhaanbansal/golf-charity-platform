'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'
import { runDraw, publishDraw, simulateDrawBatch } from '@/lib/draw-engine'
import { z } from 'zod'
import type { ActionResult } from '@/lib/types'
import { sendWinNotification, sendVerificationUpdate } from '@/lib/emails'

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') throw new Error('Unauthorized')
  return user
}

const CharitySchema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().min(10, 'Description is required'),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
})

export async function adminRunDraw(drawId: string): Promise<ActionResult> {
  try {
    await requireAdmin()
    await runDraw(drawId, false)
    revalidatePath('/admin/draws')
    return { success: true, data: undefined }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Failed to run draw' }
  }
}

export async function adminSimulateDraw(drawId: string): Promise<ActionResult<unknown>> {
  try {
    await requireAdmin()
    const result = await runDraw(drawId, true)
    return { success: true, data: result }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Failed to simulate draw' }
  }
}

export async function simulateBatch(drawId: string, iterations = 100): Promise<any[] | null> {
  try {
    await requireAdmin()
    return await simulateDrawBatch(drawId, iterations)
  } catch (e) {
    console.error(e)
    return null
  }
}

export async function adminPublishDraw(drawId: string): Promise<ActionResult> {
  try {
    await requireAdmin()
    await publishDraw(drawId)
    
    // Notify winners
    const supabase = createAdminClient()
    const { data: winners } = await supabase
      .from('draw_results')
      .select('prize_amount, user:profiles(id, full_name, email), draw:draws(draw_month, draw_year)')
      .eq('draw_id', drawId)
      .not('prize_tier', 'is', null)

    if (winners) {
      for (const w of winners) {
        const user = Array.isArray(w.user) ? w.user[0] : w.user
        const draw = Array.isArray(w.draw) ? w.draw[0] : w.draw
        
        if (user?.email && w.prize_amount && draw) {
          const monthStr = new Date(draw.draw_year, draw.draw_month - 1).toLocaleString('en-GB', { month: 'long', year: 'numeric' })
          sendWinNotification(user.email, w.prize_amount, monthStr)
        }
      }
    }

    revalidatePath('/admin/draws')
    return { success: true, data: undefined }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Failed to publish draw' }
  }
}

export async function adminCreateDraw(
  prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin()
    const supabase = createAdminClient()
    const month = parseInt(formData.get('month') as string)
    const year = parseInt(formData.get('year') as string)
    const prizePool = parseFloat(formData.get('prize_pool') as string)

    const { error } = await supabase.from('draws').insert({
      draw_month: month,
      draw_year: year,
      status: 'open',
      prize_pool: prizePool,
    })
    if (error) return { success: false, error: 'Failed to create draw' }
    revalidatePath('/admin/draws')
    return { success: true, data: undefined }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Failed' }
  }
}

export async function adminApproveWinner(submissionId: string): Promise<ActionResult> {
  try {
    await requireAdmin()
    const supabase = createAdminClient()
    const { data: sub } = await supabase
      .from('verification_submissions')
      .update({ status: 'approved', reviewed_at: new Date().toISOString() })
      .eq('id', submissionId)
      .select('draw_result_id')
      .single()

    if (sub?.draw_result_id) {
      await supabase.from('draw_results').update({ payment_status: 'paid' }).eq('id', sub.draw_result_id)
      
      // Notify winner (fetch email)
      const { data: userData } = await supabase
        .from('verification_submissions')
        .select('user:profiles(email)')
        .eq('id', submissionId)
        .single()
      
      if (userData?.user) {
        const email = Array.isArray(userData.user) ? userData.user[0]?.email : (userData.user as any)?.email
        if (email) {
          sendVerificationUpdate(email, 'approved')
        }
      }
    }
    revalidatePath('/admin/winners')
    return { success: true, data: undefined }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Failed' }
  }
}

export async function adminRejectWinner(submissionId: string, notes?: string): Promise<ActionResult> {
  try {
    await requireAdmin()
    const supabase = createAdminClient()
    await supabase
      .from('verification_submissions')
      .update({ status: 'rejected', admin_notes: notes ?? null, reviewed_at: new Date().toISOString() })
      .eq('id', submissionId)

    // Notify user
    const { data: userData } = await supabase
      .from('verification_submissions')
      .select('user:profiles(email)')
      .eq('id', submissionId)
      .single()
    
    if (userData?.user) {
      const email = Array.isArray(userData.user) ? userData.user[0]?.email : (userData.user as any)?.email
      if (email) {
        sendVerificationUpdate(email, 'rejected', notes)
      }
    }

    revalidatePath('/admin/winners')
    return { success: true, data: undefined }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Failed' }
  }
}

export async function adminCreateCharity(
  prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin()
    const result = CharitySchema.safeParse({
      name: formData.get('name'),
      description: formData.get('description'),
      website: formData.get('website') || undefined,
    })
    if (!result.success) return { success: false, error: result.error.issues[0].message }

    const supabase = createAdminClient()
    const { error } = await supabase.from('charities').insert({
      ...result.data,
      website: result.data.website || null,
    })
    if (error) return { success: false, error: 'Failed to create charity' }
    revalidatePath('/admin/charities')
    return { success: true, data: undefined }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Failed' }
  }
}

export async function adminToggleCharity(charityId: string, isActive: boolean): Promise<ActionResult> {
  try {
    await requireAdmin()
    const supabase = createAdminClient()
    await supabase.from('charities').update({ is_active: isActive }).eq('id', charityId)
    revalidatePath('/admin/charities')
    return { success: true, data: undefined }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Failed' }
  }
}
