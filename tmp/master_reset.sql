-- ============================================================
-- 🚨 GOLFGIVE MASTER RESET & SYNC
-- Run this to cleanly wipe and reinstall the correct schema
-- WARNING: This will delete ALL data in these tables!
-- ============================================================

-- 1. Drop all existing tables (in correct order of dependencies)
DROP TABLE IF EXISTS 
  public.verification_submissions,
  public.draw_results,
  public.draws,
  public.scores,
  public.subscriptions,
  public.user_charities,
  public.charity_contributions,
  public.profiles,
  public.charities
CASCADE;

-- 2. Ensure handles/triggers are gone
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user CASCADE;
DROP FUNCTION IF EXISTS public.update_updated_at CASCADE;
DROP FUNCTION IF EXISTS public.enforce_rolling_scores CASCADE;

-- 3. Now run your 001_schema.sql code here!
-- (I have included the project source of truth below for your convenience)

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- CHARITIES
create table public.charities (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  logo_url text,
  website text,
  is_active boolean not null default true,
  total_raised numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

-- PROFILES
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  handicap numeric(4,1),
  role text not null default 'user' check (role in ('user', 'admin')),
  charity_id uuid references public.charities(id) on delete set null,
  charity_percentage integer not null default 10 check (charity_percentage between 10 and 100),
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  subscription_status text not null default 'inactive' check (subscription_status in ('active', 'inactive', 'cancelled', 'past_due')),
  subscription_plan text check (subscription_plan in ('monthly', 'yearly')),
  subscription_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- HANDLES & TRIGGERS
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- SCORES
create table public.scores (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  score integer not null check (score between 1 and 45),
  played_at date not null,
  notes text,
  created_at timestamptz not null default now()
);

-- DRAWS
create table public.draws (
  id uuid primary key default uuid_generate_v4(),
  draw_month integer not null check (draw_month between 1 and 12),
  draw_year integer not null,
  drawn_numbers integer[] check (array_length(drawn_numbers, 1) = 5),
  status text not null default 'scheduled' check (status in ('scheduled', 'open', 'drawn', 'published')),
  prize_pool numeric(12,2) not null default 0,
  jackpot_amount numeric(12,2) not null default 0,
  rollover_amount numeric(12,2) not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  published_at timestamptz,
  unique(draw_month, draw_year)
);

-- DRAW RESULTS
create table public.draw_results (
  id uuid primary key default uuid_generate_v4(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  matched_count integer not null check (matched_count between 0 and 5),
  prize_tier text check (prize_tier in ('3match', '4match', 'jackpot')),
  prize_amount numeric(12,2),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'not_applicable')),
  created_at timestamptz not null default now(),
  unique(draw_id, user_id)
);

-- BUCKETS
insert into storage.buckets (id, name, public) 
values ('winner-proofs', 'winner-proofs', false)
on conflict do nothing;

-- SEED CHARITIES
insert into public.charities (name, description, website) values
  ('Cancer Research UK', 'Beating cancer sooner.', 'https://www.cancerresearchuk.org'),
  ('Golf Foundation', 'Golf for young people.', 'https://www.golf-foundation.org'),
  ('Macmillan Cancer Support', 'Cancer support.', 'https://www.macmillan.org.uk');

-- 4. Finally run 002 update
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'GBP';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS timezone TEXT DEFAULT 'UTC';
ALTER TABLE public.draw_results ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'GBP';
