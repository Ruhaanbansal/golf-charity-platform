// ============================================================
// GolfGive – Shared TypeScript Types
// ============================================================

export type UserRole = 'user' | 'admin'
export type SubscriptionStatus = 'active' | 'inactive' | 'cancelled' | 'past_due'
export type SubscriptionPlan = 'monthly' | 'yearly'
export type DrawStatus = 'scheduled' | 'open' | 'drawn' | 'published'
export type PrizeTier = '3match' | '4match' | 'jackpot'
export type PaymentStatus = 'pending' | 'paid' | 'not_applicable'
export type VerificationStatus = 'pending' | 'approved' | 'rejected'

export interface Charity {
  id: string
  name: string
  description: string | null
  logo_url: string | null
  website: string | null
  is_active: boolean
  total_raised: number
  created_at: string
}

export interface Profile {
  id: string
  full_name: string | null
  handicap: number | null
  role: UserRole
  charity_id: string | null
  charity_percentage: number
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  subscription_status: SubscriptionStatus
  subscription_plan: SubscriptionPlan | null
  subscription_period_end: string | null
  created_at: string
  updated_at: string
  // joined
  charity?: Charity
}

export interface Score {
  id: string
  user_id: string
  score: number
  played_at: string
  notes: string | null
  created_at: string
}

export interface Subscription {
  id: string
  user_id: string
  stripe_subscription_id: string
  stripe_price_id: string
  status: string
  plan: SubscriptionPlan
  current_period_start: string
  current_period_end: string
  cancel_at_period_end: boolean
  created_at: string
  updated_at: string
}

export interface Draw {
  id: string
  draw_month: number
  draw_year: number
  drawn_numbers: number[] | null
  status: DrawStatus
  prize_pool: number
  jackpot_amount: number
  rollover_amount: number
  notes: string | null
  created_at: string
  published_at: string | null
}

export interface DrawResult {
  id: string
  draw_id: string
  user_id: string
  matched_count: number
  prize_tier: PrizeTier | null
  prize_amount: number | null
  payment_status: PaymentStatus
  created_at: string
  // joined
  draw?: Draw
  profile?: Pick<Profile, 'id' | 'full_name'>
}

export interface VerificationSubmission {
  id: string
  draw_result_id: string
  user_id: string
  proof_url: string
  status: VerificationStatus
  admin_notes: string | null
  submitted_at: string
  reviewed_at: string | null
  // joined
  draw_result?: DrawResult
  profile?: Pick<Profile, 'id' | 'full_name'>
}

// API response helpers
export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string }
