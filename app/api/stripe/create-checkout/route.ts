import { createClient } from '@/lib/supabase/server'
import { stripe, PLANS } from '@/lib/stripe'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { plan } = await request.json() as { plan: 'monthly' | 'yearly' }
    if (!plan || !PLANS[plan]) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
    }

    // Get or create Stripe customer
    const { data: profile } = await supabase
      .from('profiles')
      .select('stripe_customer_id, full_name, currency')
      .eq('id', user.id)
      .single()

    let customerId = profile?.stripe_customer_id

    if (!customerId) {
      if (!stripe) {
        customerId = `mock_cus_${user.id}`
      } else {
        const customer = await stripe.customers.create({
          email: user.email!,
          name: profile?.full_name ?? undefined,
          metadata: { supabase_user_id: user.id },
        })
        customerId = customer.id
      }

      await supabase
        .from('profiles')
        .update({ stripe_customer_id: customerId })
        .eq('id', user.id)
    }

    const selectedPlan = PLANS[plan]
    const appUrl = process.env.NEXT_PUBLIC_APP_URL!

    // Mock mode if Stripe is not configured
    if (!stripe) {
      console.log('MOCK MODE: Simulating Stripe checkout session')
      await supabase
        .from('profiles')
        .update({ 
          subscription_status: 'active',
          subscription_plan: plan,
          subscription_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        })
        .eq('id', user.id)

      return NextResponse.json({ 
        url: `${appUrl}/subscribe/success?session_id=mock_session_${Date.now()}` 
      })
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      currency: profile?.currency?.toLowerCase() || 'gbp',
      payment_method_types: ['card'],
      line_items: [{ price: selectedPlan.priceId, quantity: 1 }],
      success_url: `${appUrl}/subscribe/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/subscribe?cancelled=true`,
      subscription_data: {
        metadata: { supabase_user_id: user.id, plan },
      },
      allow_promotion_codes: true,
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}
