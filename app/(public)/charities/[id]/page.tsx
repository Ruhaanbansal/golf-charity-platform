import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { formatCurrencyRaw } from '@/lib/utils'

export default async function CharityPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: charity } = await supabase
    .from('charities')
    .select('*')
    .eq('id', id)
    .eq('is_active', true)
    .single()

  if (!charity) notFound()

  return (
    <div className="bg-black min-h-screen">
      <Navbar />
      <main className="pt-32 pb-24 px-6">
        <div className="max-w-3xl mx-auto">
          <Link href="/charities" className="text-gray-600 hover:text-gray-400 text-sm transition-colors mb-8 inline-block">
            ← All charities
          </Link>

          <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-10">
            {/* Icon */}
            <div className="w-16 h-16 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center justify-center mb-8">
              <span className="text-3xl">❤️</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
              {charity.name}
            </h1>
            <p className="text-gray-400 text-lg leading-relaxed mb-8">
              {charity.description}
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-green-500/5 border border-green-500/20 rounded-xl p-5">
                <p className="text-gray-500 text-sm mb-1">Total raised via GolfGive</p>
                <p className="text-2xl font-bold text-green-400">
                  {formatCurrencyRaw(charity.total_raised)}
                </p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-5">
                <p className="text-gray-500 text-sm mb-1">Min. contribution</p>
                <p className="text-2xl font-bold text-white">10%</p>
                <p className="text-gray-600 text-xs">of your subscription</p>
              </div>
            </div>

            {/* Website link */}
            {charity.website && (
              <a
                href={charity.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-green-400 hover:text-green-300 text-sm transition-colors mb-8"
              >
                Visit {charity.name} website →
              </a>
            )}

            {/* CTA */}
            <div className="pt-6 border-t border-white/10">
              <p className="text-gray-500 text-sm mb-4">
                Subscribe to GolfGive and direct your contribution to {charity.name}.
              </p>
              <Link href="/subscribe">
                <span className="inline-block bg-green-500 hover:bg-green-400 text-black font-bold px-8 py-3.5 rounded-full transition-all hover:scale-105">
                  Support {charity.name}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
