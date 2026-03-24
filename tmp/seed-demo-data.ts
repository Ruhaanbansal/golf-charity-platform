import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function seedData() {
  console.log('🚀 Starting Demo Data Seeding...')

  // 1. Create/Update Demo User
  const demoEmail = 'user@golfgive.com'
  const demoPassword = 'GolfGive2024!'
  
  console.log(`👤 Setting up User: ${demoEmail}...`)
  const { data: demoAuth, error: demoAuthError } = await supabase.auth.admin.createUser({
    email: demoEmail,
    password: demoPassword,
    email_confirm: true,
    user_metadata: { full_name: 'Alex Miller (Demo User)' }
  })

  let demoId = demoAuth?.user?.id
  if (demoAuthError && demoAuthError.message.includes('already registered')) {
    const { data: list } = await supabase.auth.admin.listUsers()
    demoId = list?.users.find(u => u.email === demoEmail)?.id
    console.log('✅ User already exists, updating profile...')
  }

  if (demoId) {
    console.log('✅ Synchronizing User Profile...')
    const { error: upsertError } = await supabase.from('profiles').upsert({
      id: demoId,
      full_name: 'Alex Miller (Demo)',
      subscription_status: 'active',
      subscription_plan: 'yearly',
      handicap: 12.4,
      charity_percentage: 15
    }, { onConflict: 'id' })
    if (upsertError) console.error('Error upserting demo profile:', upsertError.message)
  }

  // 2. Create/Update Admin User
  const adminEmail = 'admin@golfgive.com'
  const adminPassword = 'AdminGive2024!'

  console.log(`🛡️ Setting up Admin: ${adminEmail}...`)
  const { data: adminAuth, error: adminAuthError } = await supabase.auth.admin.createUser({
    email: adminEmail,
    password: adminPassword,
    email_confirm: true,
    user_metadata: { full_name: 'Platform Admin' }
  })

  let adminId = adminAuth?.user?.id
  if (adminAuthError && adminAuthError.message.includes('already registered')) {
    const { data: list } = await supabase.auth.admin.listUsers()
    adminId = list?.users.find(u => u.email === adminEmail)?.id
    console.log('✅ Admin already exists, synchronizing profile...')
  }

  if (adminId) {
    const { error: upsertError } = await supabase.from('profiles').upsert({
      id: adminId,
      full_name: 'Platform Admin',
      role: 'admin'
    }, { onConflict: 'id' })
    if (upsertError) console.error('Error upserting admin profile:', upsertError.message)
  }

  // 3. Seed Charities (if not already there)
  console.log('🏥 Seeding Charities...')
  const { data: charity } = await supabase.from('charities').select('id').limit(1).single()
  if (!charity) {
    await supabase.from('charities').insert([
      { name: 'Cancer Research UK', description: 'Beating cancer sooner.', website: 'https://cruk.org' },
      { name: 'Golf Foundation', description: 'Golf for young people.', website: 'https://golf-foundation.org' }
    ])
  }
  const { data: charities } = await supabase.from('charities').select('id')
  const charityId = charities?.[0]?.id

  if (demoId && charityId) {
    await supabase.from('profiles').update({ charity_id: charityId }).eq('id', demoId)
  }

  // 4. Seed Scores for Demo User
  if (demoId) {
    console.log('⛳ Seeding Scores...')
    await supabase.from('scores').delete().eq('user_id', demoId)
    await supabase.from('scores').insert([
      { user_id: demoId, score: 38, played_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
      { user_id: demoId, score: 35, played_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
      { user_id: demoId, score: 41, played_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
      { user_id: demoId, score: 32, played_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() },
      { user_id: demoId, score: 39, played_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString() }
    ])
  }

  // 5. Seed Draws & Results
  console.log('🎯 Seeding Draws & Results...')
  const now = new Date()
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  
  const { data: draw } = await supabase.from('draws').insert({
    draw_month: lastMonth.getMonth() + 1,
    draw_year: lastMonth.getFullYear(),
    drawn_numbers: [38, 12, 5, 22, 41],
    status: 'published',
    prize_pool: 2500,
    jackpot_amount: 1000,
    published_at: new Date().toISOString()
  }).select().single()

  if (draw && demoId) {
    await supabase.from('draw_results').insert({
      draw_id: draw.id,
      user_id: demoId,
      matched_count: 2, // Matched 38 and 41
      prize_tier: '3match',
      prize_amount: 50,
      payment_status: 'paid'
    })
  }

  console.log('✨ Seeding Completed Successfully!')
}

seedData().catch(console.error)
