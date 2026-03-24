import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-black border-t border-white/10 py-12 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="text-white font-bold text-xl mb-3">
            Golf<span className="text-green-400">Give</span>
          </div>
          <p className="text-gray-500 text-sm leading-relaxed">
            Play golf. Win prizes. Change lives.
          </p>
        </div>

        <div>
          <div className="text-white font-semibold text-sm mb-4">Platform</div>
          <div className="flex flex-col gap-2">
            <Link href="/how-it-works" className="text-gray-500 hover:text-white text-sm transition-colors">How it works</Link>
            <Link href="/charities" className="text-gray-500 hover:text-white text-sm transition-colors">Charities</Link>
            <Link href="/subscribe" className="text-gray-500 hover:text-white text-sm transition-colors">Subscribe</Link>
          </div>
        </div>

        <div>
          <div className="text-white font-semibold text-sm mb-4">Account</div>
          <div className="flex flex-col gap-2">
            <Link href="/login" className="text-gray-500 hover:text-white text-sm transition-colors">Sign in</Link>
            <Link href="/signup" className="text-gray-500 hover:text-white text-sm transition-colors">Sign up</Link>
            <Link href="/dashboard" className="text-gray-500 hover:text-white text-sm transition-colors">Dashboard</Link>
          </div>
        </div>

        <div>
          <div className="text-white font-semibold text-sm mb-4">Legal</div>
          <div className="flex flex-col gap-2">
            <Link href="/privacy" className="text-gray-500 hover:text-white text-sm transition-colors">Privacy policy</Link>
            <Link href="/terms" className="text-gray-500 hover:text-white text-sm transition-colors">Terms of service</Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-gray-600 text-xs">© 2026 GolfGive. All rights reserved.</p>
        <p className="text-gray-600 text-xs">A portion of every subscription goes directly to charity.</p>
      </div>
    </footer>
  )
}