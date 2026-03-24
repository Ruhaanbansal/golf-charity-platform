import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function createDemoUser() {
  const email = 'demo@golfgive.com'
  const password = 'GolfGive2024!'
  const fullName = 'Demo User'

  console.log(`Creating demo user: ${email}...`)

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName }
  })

  if (error) {
    if (error.message.includes('already registered')) {
      console.log('Demo user already exists.')
    } else {
      console.error('Error creating demo user:', error.message)
      process.exit(1)
    }
  } else {
    console.log('Demo user created successfully:', data.user.id)
  }

  // Update profile to be an admin if needed, or just leave as user
  // For demo purposes, 'user' is enough to see the dashboard
}

createDemoUser()
