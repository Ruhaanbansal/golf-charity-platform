'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import type { ActionResult } from '@/lib/types'
import { sendWelcomeEmail } from '@/lib/emails'

const SignInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const SignUpSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  full_name: z.string().min(2, 'Full name is required'),
})

const ForgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
})

const ResetPasswordSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export async function signIn(
  prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const result = SignInSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!result.success) {
    return { success: false, error: result.error.issues[0].message }
  }

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.signInWithPassword(result.data)

  if (authError || !user) {
    return { success: false, error: 'Invalid email or password.' }
  }

  // Fetch role for redirect
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role === 'admin') {
    redirect('/admin')
  }

  redirect('/dashboard')
}

export async function signUp(
  prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const role = formData.get('role') as string || 'user'
  
  const result = SignUpSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    full_name: formData.get('full_name'),
  })

  if (!result.success) {
    return { success: false, error: result.error.issues[0].message }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signUp({
    email: result.data.email,
    password: result.data.password,
    options: {
      data: { 
        full_name: result.data.full_name,
        role: role // Pass role to the trigger if supported, or handle separately
      },
    },
  })

  if (error) {
    return {
      success: false,
      error: error.message.includes('already registered')
        ? 'An account with this email already exists.'
        : 'Could not create account. Please try again.',
    }
  }

  // Update profile role if it's an admin (since the trigger might default to 'user')
  if (role === 'admin') {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await supabase.from('profiles').update({ role: 'admin' }).eq('id', user.id)
    }
  }

  // Send welcome email (non-blocking)
  sendWelcomeEmail(result.data.email, result.data.full_name)

  if (role === 'admin') {
    redirect('/admin')
  }

  redirect('/subscribe')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}

export async function forgotPassword(
  prevState: ActionResult<string>,
  formData: FormData
): Promise<ActionResult<string>> {
  const result = ForgotPasswordSchema.safeParse({
    email: formData.get('email'),
  })

  if (!result.success) {
    return { success: false, error: result.error.issues[0].message }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(result.data.email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
  })

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, data: 'Check your email for a password reset link.' }
}

export async function resetPassword(
  prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const result = ResetPasswordSchema.safeParse({
    password: formData.get('password'),
  })

  if (!result.success) {
    return { success: false, error: result.error.issues[0].message }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({
    password: result.data.password,
  })

  if (error) {
    return { success: false, error: error.message }
  }

  redirect('/login?message=Password updated successfully.')
}
