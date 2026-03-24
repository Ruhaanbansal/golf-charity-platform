import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

export const metadata = {
  title: 'Privacy Policy | GolfGive',
}

export default function PrivacyPage() {
  return (
    <div className="bg-black min-h-screen">
      <Navbar />
      <main className="pt-32 pb-24 px-6">
        <div className="max-w-3xl mx-auto prose prose-invert">
          <h1 className="text-3xl font-bold text-white mb-2">Privacy Policy</h1>
          <p className="text-gray-500 text-sm mb-10">Last updated: March 2026</p>

          <section className="space-y-6 text-gray-400 leading-relaxed">
            <div>
              <h2 className="text-white font-semibold text-xl mb-2">Information we collect</h2>
              <p>We collect your name, email address, and golf scores when you create an account. We also collect payment information (handled directly and securely by Stripe) and IP address logs for security purposes.</p>
            </div>
            <div>
              <h2 className="text-white font-semibold text-xl mb-2">How we use your information</h2>
              <p>Your information is used to operate the GolfGive platform, process your subscription, calculate draw entries based on your Stableford scores, and send you important service updates. We do not sell your data to third parties.</p>
            </div>
            <div>
              <h2 className="text-white font-semibold text-xl mb-2">Charity contributions</h2>
              <p>We share aggregated contribution data with our charity partners. We do not share personally identifiable information with charities without your consent.</p>
            </div>
            <div>
              <h2 className="text-white font-semibold text-xl mb-2">Data retention</h2>
              <p>We retain your account data for as long as your account is active. You may request deletion of your account and associated data at any time by emailing us.</p>
            </div>
            <div>
              <h2 className="text-white font-semibold text-xl mb-2">Cookies</h2>
              <p>We use essential session cookies for authentication. We do not use tracking cookies or third-party advertising cookies.</p>
            </div>
            <div>
              <h2 className="text-white font-semibold text-xl mb-2">Contact</h2>
              <p>For any privacy concerns, contact us at privacy@golfgive.co.uk.</p>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}
