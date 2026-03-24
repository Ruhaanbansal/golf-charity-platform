import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import VerifyClient from './VerifyClient'

export const metadata = { title: 'Upload Proof | GolfGive' }

export default async function VerifyPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Verify this draw result belongs to the user and is a win
  const { data: win } = await supabase
    .from('draw_results')
    .select('*, draw:draws(draw_month, draw_year)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!win) notFound()

  return (
    <div className="max-w-xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Verify your win</h1>
        <p className="text-gray-500 text-sm">
          Please upload a clear photo of your scorecard for the draw period.
        </p>
      </div>
      <VerifyClient winId={id} win={win} />
    </div>
  )
}
