'use client'

import { cn } from '@/lib/utils'

interface DrawBallProps {
  number: number
  matched?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function DrawBall({ number, matched = false, size = 'md' }: DrawBallProps) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-lg',
  }

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-bold border-2 transition-all duration-300',
        sizes[size],
        matched
          ? 'bg-green-500 border-green-400 text-black shadow-[0_0_20px_rgba(34,197,94,0.4)]'
          : 'bg-white/10 border-white/20 text-gray-300'
      )}
    >
      {number}
    </div>
  )
}
