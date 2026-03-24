import { stripe } from '@/lib/stripe'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
import type Stripe from 'stripe'

export async function POST(request: Request) {
  const body = await request.text()
  const sig = request.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = createAdminClient()

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      if (session.mode !== 'subscription') break

      const sub = await stripe.subscriptions.retrieve(session.subscription as string)
      const userId = sub.metadata?.supabase_user_id ?? session.metadata?.supabase_user_id
      const plan = sub.metadata?.plan as string ?? 'monthly'

      if (!userId) break

      await supabase.from('subscriptions').upsert({
        user_id: userId,
        stripe_subscription_id: sub.id,
        stripe_price_id: sub.items.data[0].price.id,
        status: sub.status === 'active' ? 'active' : sub.status,
        plan,
        current_period_start: new Date((sub as any).current_period_start * 1000).toISOString(),
        current_period_end: new Date((sub as any).current_period_end * 1000).toISOString(),
        cancel_at_period_end: (sub as any).cancel_at_period_end,
      }, { onConflict: 'stripe_subscription_id' })

      await supabase.from('profiles').update({
        stripe_subscription_id: sub.id,
        subscription_status: 'active',
        subscription_plan: plan,
        subscription_period_end: new Date((sub as any).current_period_end * 1000).toISOString(),
      }).eq('id', userId)

      break
    }

    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription
      const userId = sub.metadata?.supabase_user_id

      const status = sub.status === 'active'
        ? 'active'
        : sub.status === 'past_due'
        ? 'past_due'
        : sub.cancel_at_period_end
        ? 'cancelled'
        : 'inactive'

      await supabase.from('subscriptions').update({
        status: sub.status as string,
        current_period_start: new Date((sub as any).current_period_start * 1000).toISOString(),
        current_period_end: new Date((sub as any).current_period_end * 1000).toISOString(),
        cancel_at_period_end: (sub as any).cancel_at_period_end,
      }).eq('stripe_subscription_id', sub.id)

      if (userId) {
        await supabase.from('profiles').update({
          subscription_status: status,
          subscription_period_end: new Date((sub as any).current_period_end * 1000).toISOString(),
        }).eq('id', userId)
      }

      break
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription
      const userId = sub.metadata?.supabase_user_id

      await supabase.from('subscriptions').update({
        status: 'cancelled',
      }).eq('stripe_subscription_id', sub.id)

      if (userId) {
        await supabase.from('profiles').update({
          subscription_status: 'cancelled',
        }).eq('id', userId)
      }

      break
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as any
      const subscriptionId = invoice.subscription as string
      
      await supabase.from('subscriptions').update({
        status: 'past_due',
      }).eq('stripe_subscription_id', subscriptionId)

      const { data: sub } = await supabase
        .from('subscriptions')
        .select('user_id')
        .eq('stripe_subscription_id', subscriptionId)
        .single()

      if (sub?.user_id) {
        await supabase.from('profiles').update({
          subscription_status: 'past_due',
        }).eq('id', sub.user_id)
        
        // Notify user about failed payment
        const { data: profile } = await supabase.from('profiles').select('email').eq('id', sub.user_id).single()
        if (profile?.email) {
          const { sendVerificationUpdate } = await import('@/lib/emails')
          // Re-using verification update logic for simple notification for now
          // or create a new sendPaymentFailedEmail
        }
      }
      break
    }

    default:
      break
  }

  return NextResponse.json({ received: true })
}
