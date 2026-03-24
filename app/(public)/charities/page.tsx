import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import type { Charity } from '@/lib/types'
import { formatCurrencyRaw } from '@/lib/utils'

export const metadata = {
  title: 'Charity Partners | GolfGive',
  description: 'Explore verified charity partners you can support through your GolfGive subscription.',
}

export default async function CharitiesPage() {
  const supabase = await createClient()
  const { data: charities } = await supabase
    .from('charities')
    .select('*')
    .eq('is_active', true)
    .order('name')

  return (
    <div className="bg-black min-h-screen">
      <Navbar />

      <main className="pt-32 pb-24 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-4 py-1.5 mb-6">
              <span className="text-green-400 text-sm font-medium">❤️ Making a difference</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
              Play for what matters
            </h1>
            <p className="text-gray-400 text-xl max-w-2xl mx-auto">
              Every subscription funds a cause you believe in. Choose from our verified partners below.
            </p>
          </div>

          {/* Charity Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(charities as Charity[] ?? []).map((charity) => (
              <Link
                key={charity.id}
                href={`/charities/${charity.id}`}
                className="group block"
              >
                <div className="h-full bg-white/[0.03] border border-white/10 rounded-2xl p-7 hover:border-green-500/30 hover:bg-white/[0.05] transition-all duration-200">
                  {/* Icon placeholder */}
                  <div className="w-12 h-12 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center justify-center mb-5 group-hover:bg-green-500/20 transition-colors">
                    <span className="text-green-400 text-xl">❤️</span>
                  </div>
                  <h2 className="text-white font-bold text-lg mb-2 group-hover:text-green-400 transition-colors">
                    {charity.name}
                  </h2>
                  <p className="text-gray-500 text-sm leading-relaxed mb-5 line-clamp-2">
                    {charity.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-600 mb-0.5">Total raised</p>
                      <p className="text-green-400 font-bold text-sm">
                        {formatCurrencyRaw(charity.total_raised)}
                      </p>
                    </div>
                    <span className="text-gray-600 group-hover:text-green-400 transition-colors text-sm">
                      View →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center mt-16">
            <p className="text-gray-500 mb-6">
              Don&apos;t see your charity? We&apos;re always adding new partners.
            </p>
            <Link href="/subscribe">
              <span className="inline-block bg-green-500 hover:bg-green-400 text-black font-bold px-8 py-3.5 rounded-full transition-all hover:scale-105">
                Start supporting a charity
              </span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
