-- ============================================================
-- GolfGive Database Sync Script
-- Use this to add missing columns to your existing tables
-- ============================================================

-- 1. Sync PROFILES table
ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS handicap numeric(4,1),
  ADD COLUMN IF NOT EXISTS charity_id uuid REFERENCES public.charities(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS charity_percentage integer NOT NULL DEFAULT 10 CHECK (charity_percentage BETWEEN 10 AND 100),
  ADD COLUMN IF NOT EXISTS stripe_customer_id text UNIQUE,
  ADD COLUMN IF NOT EXISTS stripe_subscription_id text UNIQUE,
  ADD COLUMN IF NOT EXISTS subscription_status text NOT NULL DEFAULT 'inactive' CHECK (subscription_status IN ('active', 'inactive', 'cancelled', 'past_due')),
  ADD COLUMN IF NOT EXISTS subscription_plan text CHECK (subscription_plan IN ('monthly', 'yearly')),
  ADD COLUMN IF NOT EXISTS subscription_period_end timestamptz;

-- 2. Update CHARITIES table (if 'website_url' exists instead of 'website')
DO $$ 
BEGIN 
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='charities' AND column_name='website_url') THEN
    ALTER TABLE public.charities RENAME COLUMN website_url TO website;
  END IF;
END $$;

-- 3. Ensure other tables exist (these are likely missing)
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id                     uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id                uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  stripe_subscription_id text UNIQUE NOT NULL,
  stripe_price_id        text NOT NULL,
  status                 text NOT NULL CHECK (status IN ('active', 'cancelled', 'past_due', 'incomplete', 'trialing')),
  plan                   text NOT NULL CHECK (plan IN ('monthly', 'yearly')),
  current_period_start   timestamptz NOT NULL,
  current_period_end     timestamptz NOT NULL,
  cancel_at_period_end   boolean NOT NULL DEFAULT false,
  created_at             timestamptz NOT NULL DEFAULT now(),
  updated_at             timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.scores (
  id        uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id   uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  score     integer NOT NULL CHECK (score BETWEEN 1 AND 45),
  played_at date NOT NULL,
  notes     text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.draws (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_month      integer NOT NULL CHECK (draw_month BETWEEN 1 AND 12),
  draw_year       integer NOT NULL,
  drawn_numbers   integer[] CHECK (array_length(drawn_numbers, 1) = 5),
  status          text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'open', 'drawn', 'published')),
  prize_pool      numeric(12,2) NOT NULL DEFAULT 0,
  jackpot_amount  numeric(12,2) NOT NULL DEFAULT 0,
  rollover_amount numeric(12,2) NOT NULL DEFAULT 0,
  notes           text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  published_at    timestamptz,
  UNIQUE(draw_month, draw_year)
);

CREATE TABLE IF NOT EXISTS public.draw_results (
  id             uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_id        uuid NOT NULL REFERENCES public.draws(id) ON DELETE CASCADE,
  user_id        uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  matched_count  integer NOT NULL CHECK (matched_count BETWEEN 0 AND 5),
  prize_tier     text CHECK (prize_tier IN ('3match', '4match', 'jackpot')),
  prize_amount   numeric(12,2),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'not_applicable')),
  created_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE(draw_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.verification_submissions (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_result_id  uuid NOT NULL REFERENCES public.draw_results(id) ON DELETE CASCADE,
  user_id         uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  proof_url       text NOT NULL,
  status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_notes     text,
  submitted_at    timestamptz NOT NULL DEFAULT now(),
  reviewed_at     timestamptz,
  UNIQUE(draw_result_id)
);

-- 4. Re-run Triggers if needed
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', '')
  );
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
