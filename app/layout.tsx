import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { SpeedInsights } from '@vercel/speed-insights/next'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'GolfGive – Golf that gives back',
  description:
    'Enter your Stableford scores, compete in monthly prize draws, and support the charity closest to your heart — all in one platform.',
  keywords: ['golf', 'charity', 'prize draw', 'subscription', 'stableford'],
  openGraph: {
    title: 'GolfGive – Golf that gives back',
    description: 'Enter Stableford scores, win prizes, and support charity.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-black text-white">
        <div className="mesh-bg" />
        {children}
        <SpeedInsights />
      </body>
    </html>
  )
}
