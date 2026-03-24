import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'active' | 'inactive' | 'pending' | 'cancelled' | 'paid' | 'default' | 'jackpot'
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    active: 'bg-green-500/15 text-green-400 border-green-500/30',
    inactive: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
    pending: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
    cancelled: 'bg-red-500/15 text-red-400 border-red-500/30',
    paid: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    jackpot: 'bg-yellow-400/15 text-yellow-300 border-yellow-400/30',
    default: 'bg-white/10 text-gray-300 border-white/20',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full border',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
