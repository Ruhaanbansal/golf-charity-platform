import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

export const metadata = {
  title: 'How It Works | GolfGive',
  description: 'Learn how GolfGive combines golf score tracking, monthly draws, and charity contributions.',
}

const steps = [
  {
    step: '01',
    title: 'Subscribe',
    desc: 'Choose a monthly (£10) or yearly (£96) plan. Secure payment via Stripe. Cancel anytime.',
    detail: 'A minimum of 10% of your subscription goes directly to your chosen charity — with no overhead or admin fees. You can increase this percentage at any time.',
    color: 'bg-green-500/10 border-green-500/20',
    accent: 'text-green-400',
  },
  {
    step: '02',
    title: 'Enter your scores',
    desc: 'After each round, log your Stableford score (1–45). We keep your most recent 5.',
    detail: 'Each score becomes one of your lottery numbers. Adding a new score automatically replaces your oldest. Your 5 scores are your entries into every upcoming draw.',
    color: 'bg-blue-500/10 border-blue-500/20',
    accent: 'text-blue-400',
  },
  {
    step: '03',
    title: 'The monthly draw',
    desc: 'Each month we draw 5 numbers from 1–45. Match 3, 4, or all 5 of your scores to win.',
    detail: 'Prizes are funded by a pool of subscriptions. 40% goes to the jackpot (5 matches), 35% for 4 matches, and 25% for 3 matches. If no one hits the jackpot, it rolls over.',
    color: 'bg-yellow-500/10 border-yellow-500/20',
    accent: 'text-yellow-400',
  },
  {
    step: '04',
    title: 'Win & verify',
    desc: 'Winners upload a photo of their scorecard as proof. Admin reviews within 48 hours.',
    detail: 'Once verified, your prize is paid out. Non-jackpot prizes shared equally between all matched winners.',
    color: 'bg-purple-500/10 border-purple-500/20',
    accent: 'text-purple-400',
  },
]

export default function HowItWorksPage() {
  return (
    <div className="bg-black min-h-screen">
      <Navbar />
      <main className="pt-32 pb-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
              How it works
            </h1>
            <p className="text-gray-400 text-xl">
              Four simple steps to play, win, and give back.
            </p>
          </div>

          <div className="space-y-6">
            {steps.map((s) => (
              <div key={s.step} className={`border rounded-3xl p-8 md:p-10 ${s.color}`}>
                <div className={`text-sm font-bold mb-4 ${s.accent}`}>{s.step}</div>
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">{s.title}</h2>
                <p className="text-gray-300 text-lg mb-4">{s.desc}</p>
                <p className="text-gray-500 text-sm leading-relaxed">{s.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <a
              href="/subscribe"
              className="inline-block bg-green-500 hover:bg-green-400 text-black font-bold text-lg px-10 py-4 rounded-full transition-all hover:scale-105"
            >
              Start now — £10/month
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
