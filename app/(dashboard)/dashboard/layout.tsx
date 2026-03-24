import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardNav from '@/components/layout/DashboardNav'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, subscription_status, subscription_plan, subscription_period_end, role')
    .eq('id', user.id)
    .single()

  return (
    <div className="min-h-screen bg-black">
      <DashboardNav
        profile={{
          full_name: profile?.full_name ?? 'Member',
          subscription_status: profile?.subscription_status ?? 'inactive',
          subscription_plan: profile?.subscription_plan ?? null,
          role: profile?.role ?? 'user',
        }}
      />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {children}
      </main>
    </div>
  )
}
