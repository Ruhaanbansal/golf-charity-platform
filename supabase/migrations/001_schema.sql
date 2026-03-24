-- ============================================================
-- GolfGive Platform – Full Database Schema
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- CHARITIES
-- ============================================================
create table public.charities (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  description text,
  logo_url    text,
  website     text,
  is_active   boolean not null default true,
  total_raised numeric(12,2) not null default 0,
  created_at  timestamptz not null default now()
);

-- Seed a few charities
insert into public.charities (name, description, website) values
  ('Cancer Research UK', 'The world''s leading cancer research charity, funding scientists, doctors and nurses helping to beat cancer sooner.', 'https://www.cancerresearchuk.org'),
  ('Golf Foundation', 'Making golf accessible for young people across the UK.', 'https://www.golf-foundation.org'),
  ('Macmillan Cancer Support', 'We provide medical, emotional, practical and financial support to people with cancer.', 'https://www.macmillan.org.uk'),
  ('Age UK', 'Improving later life for everyone through our information and advice, services, research and campaigning.', 'https://www.ageuk.org.uk'),
  ('Children in Need', 'BBC Children in Need''s vision is that every child in the UK has a happy, safe childhood.', 'https://www.bbcchildreninneed.co.uk');

-- ============================================================
-- PROFILES (extends auth.users)
-- ============================================================
create table public.profiles (
  id                       uuid primary key references auth.users(id) on delete cascade,
  full_name                text,
  handicap                 numeric(4,1),
  role                     text not null default 'user' check (role in ('user', 'admin')),
  charity_id               uuid references public.charities(id) on delete set null,
  charity_percentage       integer not null default 10 check (charity_percentage between 10 and 100),
  stripe_customer_id       text unique,
  stripe_subscription_id   text unique,
  subscription_status      text not null default 'inactive' check (subscription_status in ('active', 'inactive', 'cancelled', 'past_due')),
  subscription_plan        text check (subscription_plan in ('monthly', 'yearly')),
  subscription_period_end  timestamptz,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

-- Trigger: auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Trigger: keep updated_at current
create or replace function public.update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.update_updated_at();

-- ============================================================
-- SUBSCRIPTIONS
-- ============================================================
create table public.subscriptions (
  id                     uuid primary key default uuid_generate_v4(),
  user_id                uuid not null references public.profiles(id) on delete cascade,
  stripe_subscription_id text unique not null,
  stripe_price_id        text not null,
  status                 text not null check (status in ('active', 'cancelled', 'past_due', 'incomplete', 'trialing')),
  plan                   text not null check (plan in ('monthly', 'yearly')),
  current_period_start   timestamptz not null,
  current_period_end     timestamptz not null,
  cancel_at_period_end   boolean not null default false,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

create index idx_subscriptions_user_id on public.subscriptions(user_id);
create index idx_subscriptions_status on public.subscriptions(status);

create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row execute procedure public.update_updated_at();

-- ============================================================
-- SCORES
-- ============================================================
create table public.scores (
  id        uuid primary key default uuid_generate_v4(),
  user_id   uuid not null references public.profiles(id) on delete cascade,
  score     integer not null check (score between 1 and 45),
  played_at date not null,
  notes     text,
  created_at timestamptz not null default now()
);

create index idx_scores_user_id on public.scores(user_id);
create index idx_scores_played_at on public.scores(played_at desc);

-- Trigger: enforce rolling window of 5 scores per user
create or replace function public.enforce_rolling_scores()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  score_count integer;
  oldest_score_id uuid;
begin
  select count(*) into score_count
  from public.scores
  where user_id = new.user_id;

  if score_count >= 5 then
    select id into oldest_score_id
    from public.scores
    where user_id = new.user_id
    order by played_at asc, created_at asc
    limit 1;

    delete from public.scores where id = oldest_score_id;
  end if;

  return new;
end;
$$;

create trigger scores_rolling_limit
  before insert on public.scores
  for each row execute procedure public.enforce_rolling_scores();

-- ============================================================
-- DRAWS
-- ============================================================
create table public.draws (
  id              uuid primary key default uuid_generate_v4(),
  draw_month      integer not null check (draw_month between 1 and 12),
  draw_year       integer not null,
  drawn_numbers   integer[] check (array_length(drawn_numbers, 1) = 5),
  status          text not null default 'scheduled' check (status in ('scheduled', 'open', 'drawn', 'published')),
  prize_pool      numeric(12,2) not null default 0,
  jackpot_amount  numeric(12,2) not null default 0,
  rollover_amount numeric(12,2) not null default 0,
  notes           text,
  created_at      timestamptz not null default now(),
  published_at    timestamptz,
  unique(draw_month, draw_year)
);

create index idx_draws_status on public.draws(status);
create index idx_draws_year_month on public.draws(draw_year desc, draw_month desc);

-- ============================================================
-- DRAW RESULTS
-- ============================================================
create table public.draw_results (
  id             uuid primary key default uuid_generate_v4(),
  draw_id        uuid not null references public.draws(id) on delete cascade,
  user_id        uuid not null references public.profiles(id) on delete cascade,
  matched_count  integer not null check (matched_count between 0 and 5),
  prize_tier     text check (prize_tier in ('3match', '4match', 'jackpot')),
  prize_amount   numeric(12,2),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'not_applicable')),
  created_at     timestamptz not null default now(),
  unique(draw_id, user_id)
);

create index idx_draw_results_draw_id on public.draw_results(draw_id);
create index idx_draw_results_user_id on public.draw_results(user_id);

-- ============================================================
-- VERIFICATION SUBMISSIONS
-- ============================================================
create table public.verification_submissions (
  id              uuid primary key default uuid_generate_v4(),
  draw_result_id  uuid not null references public.draw_results(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  proof_url       text not null,
  status          text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_notes     text,
  submitted_at    timestamptz not null default now(),
  reviewed_at     timestamptz,
  unique(draw_result_id)
);

create index idx_verification_status on public.verification_submissions(status);
create index idx_verification_user_id on public.verification_submissions(user_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Charities: public read, admin write
alter table public.charities enable row level security;
create policy "Charities are public" on public.charities for select using (true);
create policy "Admins manage charities" on public.charities for all
  using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Profiles: users see own, admins see all
alter table public.profiles enable row level security;
create policy "Users view own profile" on public.profiles for select using (id = auth.uid());
create policy "Users update own profile" on public.profiles for update using (id = auth.uid());
create policy "Admins view all profiles" on public.profiles for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Subscriptions: users see own
alter table public.subscriptions enable row level security;
create policy "Users view own subscription" on public.subscriptions for select using (user_id = auth.uid());
create policy "Admins view all subscriptions" on public.subscriptions for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Scores: users manage own
alter table public.scores enable row level security;
create policy "Users manage own scores" on public.scores for all using (user_id = auth.uid());
create policy "Admins view all scores" on public.scores for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Draws: published draws are public, admins manage all
alter table public.draws enable row level security;
create policy "Published draws are public" on public.draws for select using (status = 'published');
create policy "Admins manage draws" on public.draws for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Draw Results: users see own, admins see all
alter table public.draw_results enable row level security;
create policy "Users view own results" on public.draw_results for select using (user_id = auth.uid());
create policy "Admins manage results" on public.draw_results for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Verification Submissions
alter table public.verification_submissions enable row level security;
create policy "Users manage own submissions" on public.verification_submissions
  for all using (user_id = auth.uid());
create policy "Admins manage all submissions" on public.verification_submissions for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- ============================================================
-- STORAGE BUCKET (proof uploads)
-- ============================================================
insert into storage.buckets (id, name, public) values ('winner-proofs', 'winner-proofs', false);

create policy "Users upload own proofs"
  on storage.objects for insert
  with check (bucket_id = 'winner-proofs' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users view own proofs"
  on storage.objects for select
  using (bucket_id = 'winner-proofs' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Admins manage all proofs"
  on storage.objects for all
  using (
    bucket_id = 'winner-proofs' and
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
