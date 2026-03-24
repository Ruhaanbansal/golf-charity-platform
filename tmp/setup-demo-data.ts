import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function setupDemo() {
  const email = 'demo@golfgive.com'
  
  // 1. Check charities
  console.log('Checking charities...')
  const { data: firstCharity, error: fetchError } = await supabase.from('charities').select('*').limit(1).single()
  
  if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 is 'no rows found'
    // This probably means a column we expected is missing
    console.error('Error fetching charities (might be schema mismatch):', fetchError.message)
    const { data: rawCols, error: colError } = await supabase.from('charities').select('*').limit(1)
    if (rawCols && rawCols.length > 0) {
      console.log('Charities columns found:', Object.keys(rawCols[0]))
    }
  }

  const { data: charities, error: charityError } = await supabase.from('charities').select('id, name')
  if (charityError) {
    console.error('Error fetching charities:', charityError.message)
  } else if (!charities || charities.length === 0) {
    console.log('No charities found. Seeding with minimal data...')
    await supabase.from('charities').insert([
      { name: 'Cancer Research UK' },
      { name: 'Golf Foundation' },
      { name: 'Macmillan' }
    ])
    console.log('Charities seeded.')
  } else {
    console.log(`Found ${charities.length} charities.`)
  }

  // 2. Activate demo user subscription
  console.log(`Activating subscription for ${email}...`)
  const { data: userData, error: userError } = await supabase.auth.admin.listUsers()
  const user = userData?.users.find(u => u.email === email)

  if (user) {
    console.log('Checking profiles table columns...')
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError) {
      console.error('Error fetching profile:', profileError.message)
    } else {
      console.log('Profile columns found:', Object.keys(profile))
      
      // Attempt update with known columns
      const updateData: any = { subscription_status: 'active' }
      if ('subscription_plan' in profile) updateData.subscription_plan = 'yearly'
      
      const { error: updateError } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', user.id)

      if (updateError) {
        console.error('Error updating profile:', updateError.message)
      } else {
        console.log('Demo user subscription activated with available columns.')
      }
    }
  } else {
    console.error('Demo user not found.')
  }
}

setupDemo()
