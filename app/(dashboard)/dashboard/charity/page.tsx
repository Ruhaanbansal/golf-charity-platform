import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CharityClient from './CharityClient'

export const metadata = { title: 'My Charity | GolfGive' }

export default async function CharityPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: charities }] = await Promise.all([
    supabase
      .from('profiles')
      .select('charity_id, charity_percentage')
      .eq('id', user.id)
      .single(),
    supabase
      .from('charities')
      .select('*')
      .eq('is_active', true)
      .order('name'),
  ])

  return (
    <CharityClient
      charities={charities ?? []}
      currentCharityId={profile?.charity_id ?? null}
      currentPercentage={profile?.charity_percentage ?? 10}
    />
  )
}
