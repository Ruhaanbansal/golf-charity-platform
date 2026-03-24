# ⛳ GolfGive – Golf that gives back.

**GolfGive** is a premium, high-performance charity fundraising platform that bridges the gap between a love for golf and charitable giving. By subscribing to the platform, golfers can support their favorite charities while entering monthly prize draws based on their real-world Stableford scores.

![GolfGive Hero](file:///c:/Users/Dell/Desktop/golf-charity-platform/public/social-preview.png)

## 🚀 Key Features

- **Score-to-Draw Mechanic**: Every Stableford score (0-45) logged by a user serves as an entry into the monthly draw.
- **Charity Support**: A minimum of 10% (configurable) of every subscription fee goes directly to a verified charity chosen by the user.
- **Automated Draw Engine**: A robust backend logic (`lib/draw-engine.ts`) matches users' most recent scores against randomly generated monthly draw numbers.
- **Tiered Prize Pool**: Revenue-driven prize pools with matches for 3, 4, or 5 numbers (Jackpot).
- **Premium Admin Suite**: Tools for managing charities, users, running and simulating draws, and verifying winner proofs.
- **Stripe Subscriptions**: Seamless monthly and yearly subscription billing and management.
- **Modern UI/UX**: Built with a sleek dark theme, glassmorphism, and smooth Framer Motion animations for a high-end feel.

## 🛠️ Tech Stack

- **Framework**: [Next.js 16 (App Router)](https://nextjs.org/)
- **UI & Styling**: [React 19](https://react.dev/), [Tailwind CSS 4](https://tailwindcss.com/)
- **Backend as a Service**: [Supabase](https://supabase.com/) (Auth, Database, Edge Functions)
- **Payments**: [Stripe](https://stripe.com/)
- **Email**: [Resend](https://resend.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons & Charts**: [Lucide React](https://lucide.dev/), [Recharts](https://recharts.org/)

---

## 🏁 Getting Started

### 1. Clone the Project

```bash
git clone https://github.com/your-username/golf-charity-platform.git
cd golf-charity-platform
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env.local` file in the root directory and populate it with your credentials:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_MONTHLY_PRICE_ID=price_...
STRIPE_YEARLY_PRICE_ID=price_...

# Resend
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=noreply@yourdomain.com

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Prize Configuration
PRIZE_POOL_PERCENTAGE=60
PLATFORM_FEE_PERCENTAGE=30
```

### 4. Database Setup

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Apply the migrations located in `supabase/migrations` to set up your tables and RLS policies.
3. Configure authentication (Email/OTP or Social) in the Supabase Auth settings.

### 5. Run Locally

```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to see the app.

---

## 🚢 Deployment

### Vercel (Recommended)

1. Push your code to a GitHub repository.
2. Import the project into [Vercel](https://vercel.com/).
3. Add all your `.env.local` variables in the Vercel project settings.
4. Set up the Stripe Webhook to point to `https://your-domain.com/api/webhooks/stripe`.

---

## 📁 Project Structure

- `app/`: Next.js App Router (Public routes, Dashboard, Admin).
- `components/`: UI components (Radix, Custom UI, Admin layout).
- `lib/`: Business logic, draw engine, Stripe/Supabase clients.
- `supabase/`: Database schema and migrations.
- `public/`: Static assets and fonts.

## ⚖️ License

Private/Proprietary for GolfGive.
