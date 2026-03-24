-- Add global readiness fields to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'GBP',
ADD COLUMN IF NOT EXISTS timezone TEXT DEFAULT 'UTC';

-- Add currency to draw results for historical tracking
ALTER TABLE public.draw_results
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'GBP';

-- Update RLS if needed (already broad enough for profiles in existing schema)
