import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ScoresClient from './ScoresClient'

export const metadata = { title: 'My Scores | GolfGive' }

export default async function ScoresPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: scores } = await supabase
    .from('scores')
    .select('*')
    .eq('user_id', user.id)
    .order('played_at', { ascending: false })

  return <ScoresClient initialScores={scores ?? []} />
}
