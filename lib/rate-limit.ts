import { NextResponse } from 'next/server'

// Simple in-memory rate limiter for demo purposes
// In production, use Redis or Supabase edge functions rate limiting
const cache = new Map<string, { count: number; expires: number }>()

export function rateLimit(ip: string, limit = 5, windowMs = 60000) {
  const now = Date.now()
  const record = cache.get(ip)

  if (!record || record.expires < now) {
    cache.set(ip, { count: 1, expires: now + windowMs })
    return { success: true, remaining: limit - 1 }
  }

  if (record.count >= limit) {
    return { success: false, remaining: 0 }
  }

  record.count++
  return { success: true, remaining: limit - record.count }
}
