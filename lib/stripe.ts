import Stripe from 'stripe'

const stripeSecretKey = process.env.STRIPE_SECRET_KEY

if (!stripeSecretKey) {
  console.warn('WARNING: STRIPE_SECRET_KEY is not set in .env.local. Stripe functionality will be disabled.')
}

export const stripe = stripeSecretKey 
  ? new Stripe(stripeSecretKey, {
      typescript: true,
      apiVersion: '2023-10-16' as any, // Standardize API version
    })
  : null as unknown as Stripe

export const PLANS = {
  monthly: {
    priceId: process.env.STRIPE_MONTHLY_PRICE_ID!,
    amount: 1000,
    label: 'Monthly',
    billing: '£10 / month',
    interval: 'month' as const,
  },
  yearly: {
    priceId: process.env.STRIPE_YEARLY_PRICE_ID!,
    amount: 9600,
    label: 'Yearly',
    billing: '£96 / year',
    interval: 'year' as const,
  },
}