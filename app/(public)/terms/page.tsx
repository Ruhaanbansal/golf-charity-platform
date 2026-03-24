import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

export const metadata = {
  title: 'Terms of Service | GolfGive',
}

export default function TermsPage() {
  return (
    <div className="bg-black min-h-screen">
      <Navbar />
      <main className="pt-32 pb-24 px-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-2">Terms of Service</h1>
          <p className="text-gray-500 text-sm mb-10">Last updated: March 2026</p>

          <div className="space-y-6 text-gray-400 leading-relaxed">
            <div>
              <h2 className="text-white font-semibold text-xl mb-2">1. Acceptance</h2>
              <p>By creating an account and subscribing to GolfGive, you agree to these Terms of Service. If you do not agree, please do not use the platform.</p>
            </div>
            <div>
              <h2 className="text-white font-semibold text-xl mb-2">2. Subscriptions</h2>
              <p>GolfGive offers monthly and yearly subscription plans. Subscriptions renew automatically until cancelled. You may cancel at any time via your account settings or by contacting support. No refunds are issued for partial periods.</p>
            </div>
            <div>
              <h2 className="text-white font-semibold text-xl mb-2">3. Draw system</h2>
              <p>Monthly draws are conducted fairly using random number generation. Score entries must be genuine Stableford golf scores. GolfGive reserves the right to disqualify entries found to be fraudulent. Winners must provide verification proof within 7 days of notification.</p>
            </div>
            <div>
              <h2 className="text-white font-semibold text-xl mb-2">4. Charity contributions</h2>
              <p>A minimum of 10% of each subscription is contributed to your chosen charity partner. GolfGive is not responsible for how charity partners use donated funds, though we only work with registered charities.</p>
            </div>
            <div>
              <h2 className="text-white font-semibold text-xl mb-2">5. Eligibility</h2>
              <p>GolfGive is open to residents of the United Kingdom aged 18 and over. Employees of GolfGive and their immediate family members are not eligible for prize draws.</p>
            </div>
            <div>
              <h2 className="text-white font-semibold text-xl mb-2">6. Limitation of liability</h2>
              <p>GolfGive is not liable for any indirect or consequential losses. Our total liability to you shall not exceed the total amount you have paid in the 12 months prior to any claim.</p>
            </div>
            <div>
              <h2 className="text-white font-semibold text-xl mb-2">7. Changes</h2>
              <p>We reserve the right to update these terms. We will notify you of significant changes via email. Continued use of the platform constitutes acceptance of the revised terms.</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
