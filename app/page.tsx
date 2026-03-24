import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import * as motion from 'framer-motion/client'

export default function Home() {
  return (
    <div className="bg-black min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow">
        {/* Hero */}
        <section className="relative min-h-[90vh] flex items-center justify-center pt-32 pb-20 overflow-hidden">
          <div className="container-center px-6 relative z-10">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="max-w-4xl mx-auto text-center"
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-4 py-1.5 mb-10"
              >
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"/>
                <span className="text-green-400 text-sm font-medium tracking-wide uppercase">Monthly draw now open</span>
              </motion.div>
    
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white leading-[1.1] mb-8 tracking-tighter">
                Golf that gives
                <span className="block text-green-400 mt-2">back.</span>
              </h1>
    
              <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-12">
                Enter your Stableford scores, compete in monthly prize draws, and support
                the charity closest to your heart — all in one platform.
              </p>
    
              <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
                <Link
                  href="/subscribe"
                  className="w-full sm:w-auto bg-green-500 hover:bg-green-400 text-black font-bold text-lg px-10 py-4 rounded-full transition-all hover:scale-105 shadow-[0_0_30px_rgba(34,197,94,0.3)] text-center"
                >
                  Start playing — £10/mo
                </Link>
                <Link
                  href="/how-it-works"
                  className="w-full sm:w-auto border border-white/20 hover:border-white/40 glass text-white font-semibold text-lg px-10 py-4 rounded-full transition-all hover:scale-105 text-center"
                >
                  How it works
                </Link>
              </div>
    
              <p className="text-gray-500 text-sm mt-8 font-medium">
                Cancel anytime · Minimum 10% goes to your chosen charity
              </p>
            </motion.div>
          </div>
        </section>

        {/* Stats */}
        <section className="border-y border-white/5 bg-white/[0.01]">
          <div className="container-center section-padding">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
              {[
                { value: '£48k+', label: 'Raised for charity' },
                { value: '1,240', label: 'Active members' },
                { value: '£12k+', label: 'Monthly prize pool' },
                { value: '18+', label: 'Charity partners' },
              ].map((stat, idx) => (
                <motion.div 
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  viewport={{ once: true }}
                  className="text-center"
                >
                  <div className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2 tracking-tight">{stat.value}</div>
                  <div className="text-gray-500 text-sm font-medium uppercase tracking-widest">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="section-padding">
          <div className="container-center">
            <div className="text-center mb-20">
              <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-6">How it works</h2>
              <p className="text-gray-400 text-lg max-w-2xl mx-auto">Three simple steps to play, win, and give back to the causes you love.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  step: '01',
                  title: 'Subscribe',
                  desc: 'Choose monthly or yearly. Pick the charity you want to support. A minimum of 10% of your subscription goes directly to them.',
                },
                {
                  step: '02',
                  title: 'Enter your scores',
                  desc: 'Log your latest Stableford scores after each round. We keep your most recent 5. Every score is your entry into the monthly draw.',
                },
                {
                  step: '03',
                  title: 'Win prizes',
                  desc: 'Every month we draw 5 numbers. Match 3, 4, or all 5 of your scores to win from the prize pool. Jackpot rolls over if unclaimed.',
                },
              ].map((item, idx) => (
                <motion.div 
                  key={item.step}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.15, duration: 0.6 }}
                >
                  <Card className="p-8 h-full flex flex-col" hover glow>
                    <div className="text-green-400 font-black text-2xl mb-6 opacity-50">{item.step}</div>
                    <h3 className="text-white font-bold text-2xl mb-4 tracking-tight">{item.title}</h3>
                    <p className="text-gray-400 text-base leading-relaxed">{item.desc}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Prize pool breakdown */}
        <section className="section-padding bg-white/[0.02] border-y border-white/5">
          <div className="container-center">
            <div className="text-center mb-20">
              <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-6">Prize pool breakdown</h2>
              <p className="text-gray-400 text-lg">Every subscription contributes. Every match wins.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {[
                { match: '5 numbers', share: '40%', label: 'Jackpot', color: 'text-yellow-400', border: 'border-yellow-400/20', bg: 'bg-yellow-400/5', note: 'Rolls over if unclaimed' },
                { match: '4 numbers', share: '35%', label: 'Major prize', color: 'text-green-400', border: 'border-green-400/20', bg: 'bg-green-400/5', note: 'Split between winners' },
                { match: '3 numbers', share: '25%', label: 'Prize', color: 'text-blue-400', border: 'border-blue-400/20', bg: 'bg-blue-400/5', note: 'Split between winners' },
              ].map((tier, idx) => (
                <motion.div 
                  key={tier.match}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className={`${tier.bg} border ${tier.border} rounded-3xl p-10 text-center flex flex-col justify-between h-full`}
                >
                  <div>
                    <div className={`text-5xl font-black ${tier.color} mb-4 tracking-tighter`}>{tier.share}</div>
                    <div className="text-white font-bold text-xl mb-2">{tier.label}</div>
                    <div className="text-gray-500 text-sm font-medium mb-6 uppercase tracking-widest">Match {tier.match}</div>
                  </div>
                  <div className="text-gray-600 text-xs font-medium border-t border-white/5 pt-4">{tier.note}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Charities */}
        <section className="section-padding">
          <div className="container-center text-center">
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-6">Play for what matters</h2>
            <p className="text-gray-400 text-lg mb-16 max-w-2xl mx-auto">Choose from our verified charity partners or suggest your own. Your contribution goes directly to the causes you care about.</p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-16 px-4">
              {[
                'Cancer Research UK',
                'Golf Foundation',
                'Macmillan Cancer Support',
                'Age UK',
                'Children in Need',
                'Your favorite charity →',
              ].map((name, idx) => (
                <motion.div 
                  key={name}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white/5 border border-white/10 rounded-2xl px-6 py-8 text-gray-300 text-sm font-bold hover:border-green-500/30 hover:text-white transition-all cursor-pointer group"
                >
                  <span className="group-hover:text-green-400 transition-colors uppercase tracking-widest">{name}</span>
                </motion.div>
              ))}
            </div>

            <Link href="/charities" className="text-green-400 hover:text-green-300 text-sm font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2">
              View all 100+ charity partners <span className="text-xl">→</span>
            </Link>
          </div>
        </section>

        {/* CTA */}
        <section className="section-padding pb-32">
          <div className="container-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="max-w-4xl mx-auto text-center bg-green-500/10 border border-green-500/20 rounded-[3rem] p-12 md:p-20 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 blur-[100px] -mr-32 -mt-32" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-green-500/5 blur-[100px] -ml-32 -mb-32" />
              
              <h2 className="text-4xl md:text-6xl font-black text-white mb-8 tracking-tighter leading-none relative z-10">
                Ready to make your <br className="hidden md:block" />
                <span className="text-green-500">round count?</span>
              </h2>
              <p className="text-gray-400 text-lg md:text-xl mb-12 max-w-2xl mx-auto relative z-10">
                Join over 1,200 golfers already playing, winning, and giving back every month.
              </p>
              <Link
                href="/subscribe"
                className="inline-block bg-green-500 hover:bg-green-400 text-black font-black text-xl px-12 py-5 rounded-full transition-all hover:scale-105 shadow-[0_0_50px_rgba(34,197,94,0.2)] relative z-10"
              >
                Join GolfGive today
              </Link>
              <p className="text-gray-600 text-sm mt-6 font-medium relative z-10">From £10/month · Cancel anytime</p>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}