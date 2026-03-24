import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = 'GBP'): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount / 100) // amount in pence
}

export function formatCurrencyRaw(amount: number, currency = 'GBP'): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatMonth(month: number, year: number): string {
  return new Intl.DateTimeFormat('en-GB', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1))
}

export function getMonthName(month: number): string {
  return new Intl.DateTimeFormat('en-GB', { month: 'long' }).format(
    new Date(2000, month - 1)
  )
}

export function matchLabel(count: number): string {
  if (count === 5) return 'Jackpot!'
  if (count === 4) return '4 matches'
  if (count === 3) return '3 matches'
  return `${count} matches`
}

export function calculatePrizePoolTiers(totalPool: number) {
  return {
    fiveMatch: Math.floor(totalPool * 0.40 * 100) / 100,
    fourMatch: Math.floor(totalPool * 0.35 * 100) / 100,
    threeMatch: Math.floor(totalPool * 0.25 * 100) / 100,
  }
}

export function getMatchCount(
  userScores: number[],
  drawnNumbers: number[]
): number {
  return userScores.filter(score => drawnNumbers.includes(score)).length
}