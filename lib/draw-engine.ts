import { createAdminClient } from '@/lib/supabase/admin'
import { stripe } from '@/lib/stripe'
import { calculatePrizePoolTiers } from '@/lib/utils'
import type { PrizeTier } from '@/lib/types'

export async function runDraw(drawId: string, simulate = false) {
  const supabase = createAdminClient()

  // 1. Get draw
  const { data: draw, error: drawError } = await supabase
    .from('draws')
    .select('*')
    .eq('id', drawId)
    .single()

  if (drawError || !draw) throw new Error('Draw not found')
  if (draw.status !== 'open' && !simulate) throw new Error('Draw is not open')

  // 2. Generate 5 unique random numbers 1-45
  const drawn = generateDrawnNumbers()

  // 3. Get all active subscribers
  const { data: activeUsers } = await supabase
    .from('profiles')
    .select('id, subscription_status')
    .eq('subscription_status', 'active')

  if (!activeUsers?.length) {
    return { drawn, results: [], simulate }
  }

  const userIds = activeUsers.map((u) => u.id)

  // 4. Get scores for all active users
  const { data: allScores } = await supabase
    .from('scores')
    .select('user_id, score')
    .in('user_id', userIds)

  // 5. Group scores by user
  const scoresByUser = new Map<string, number[]>()
  for (const row of allScores ?? []) {
    const existing = scoresByUser.get(row.user_id) ?? []
    scoresByUser.set(row.user_id, [...existing, row.score])
  }

  // 6. Calculate matches
  const results = Array.from(scoresByUser.entries()).map(([userId, scores]) => {
    const matched = scores.filter((s) => drawn.includes(s)).length
    let tier: PrizeTier | null = null
    if (matched === 5) tier = 'jackpot'
    else if (matched === 4) tier = '4match'
    else if (matched === 3) tier = '3match'
    return { user_id: userId, matched_count: matched, prize_tier: tier }
  })

  // 7. Calculate prize amounts
  const tiers = calculatePrizePoolTiers(draw.prize_pool + draw.rollover_amount)

  const tierWinners = {
    jackpot: results.filter((r) => r.prize_tier === 'jackpot').length,
    '4match': results.filter((r) => r.prize_tier === '4match').length,
    '3match': results.filter((r) => r.prize_tier === '3match').length,
  }

  const jackpotWon = tierWinners.jackpot > 0
  const newRollover = jackpotWon ? 0 : draw.rollover_amount + tiers.fiveMatch

  const drawResultRows = results.map((r) => {
    let prize: number | null = null
    if (r.prize_tier === 'jackpot' && tierWinners.jackpot > 0) {
      prize = (tiers.fiveMatch + draw.rollover_amount) / tierWinners.jackpot
    } else if (r.prize_tier === '4match' && tierWinners['4match'] > 0) {
      prize = tiers.fourMatch / tierWinners['4match']
    } else if (r.prize_tier === '3match' && tierWinners['3match'] > 0) {
      prize = tiers.threeMatch / tierWinners['3match']
    }
    return {
      draw_id: drawId,
      user_id: r.user_id,
      matched_count: r.matched_count,
      prize_tier: r.prize_tier,
      prize_amount: prize,
      payment_status: r.prize_tier ? 'pending' : 'not_applicable',
    }
  })

  if (simulate) {
    return { drawn, results: drawResultRows, simulate: true, newRollover, tierWinners }
  }

  // 8. Persist results
  await supabase
    .from('draws')
    .update({
      drawn_numbers: drawn,
      status: 'drawn',
      rollover_amount: newRollover,
    })
    .eq('id', drawId)

  await supabase.from('draw_results').insert(drawResultRows)

  return { drawn, results: drawResultRows, simulate: false, newRollover, tierWinners }
}

export async function simulateDrawBatch(drawId: string, iterations = 100) {
  const supabase = createAdminClient()
  const { data: activeUsers } = await supabase
    .from('profiles')
    .select('id')
    .eq('subscription_status', 'active')
  
  if (!activeUsers?.length) return null

  const { data: allScores } = await supabase
    .from('scores')
    .select('user_id, score')
    .in('user_id', activeUsers.map(u => u.id))

  const scoresByUser = new Map<string, number[]>()
  for (const row of allScores ?? []) {
    const existing = scoresByUser.get(row.user_id) ?? []
    scoresByUser.set(row.user_id, [...existing, row.score])
  }

  const batchResults = []

  for (let i = 0; i < iterations; i++) {
    const drawn = generateDrawnNumbers()
    const tierWinners = { jackpot: 0, '4match': 0, '3match': 0 }
    
    for (const scores of scoresByUser.values()) {
      const matched = scores.filter(s => drawn.includes(s)).length
      if (matched === 5) tierWinners.jackpot++
      else if (matched === 4) tierWinners['4match']++
      else if (matched === 3) tierWinners['3match']++
    }
    batchResults.push(tierWinners)
  }

  return batchResults
}

function generateDrawnNumbers(): number[] {
  const drawn: number[] = []
  while (drawn.length < 5) {
    const n = Math.floor(Math.random() * 45) + 1
    if (!drawn.includes(n)) drawn.push(n)
  }
  return drawn
}

export async function publishDraw(drawId: string) {
  const supabase = createAdminClient()
  const { error } = await supabase
    .from('draws')
    .update({ status: 'published', published_at: new Date().toISOString() })
    .eq('id', drawId)

  if (error) throw new Error('Failed to publish draw')
}

export async function calculateMonthlyPrizePool(): Promise<number> {
  const supabase = createAdminClient()
  const { count } = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('subscription_status', 'active')

  const activeCount = count ?? 0
  const monthlyRevenuePence = activeCount * 1000 // £10 per user
  const prizePoolPct = Number(process.env.PRIZE_POOL_PERCENTAGE ?? 60) / 100
  return (monthlyRevenuePence / 100) * prizePoolPct
}
