import { cn } from '@/lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  glow?: boolean
}

export function Card({ children, className, hover = false, glow = false }: CardProps) {
  return (
    <div
      className={cn(
        'glass rounded-2xl transition-all duration-300 overflow-hidden',
        hover && 'glass-hover cursor-pointer',
        glow && 'hover:border-green-500/30 hover:shadow-[0_0_40px_rgba(34,197,94,0.1)]',
        className
      )}
    >
      {children}
    </div>
  )
}

interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  icon?: React.ReactNode
  accent?: 'green' | 'yellow' | 'blue' | 'white'
}

export function StatCard({ label, value, sub, icon, accent = 'green' }: StatCardProps) {
  const accents = {
    green: 'text-green-400',
    yellow: 'text-yellow-400',
    blue: 'text-blue-400',
    white: 'text-white',
  }
  return (
    <Card className="p-5 sm:p-6 lg:p-8">
      <div className="flex items-start justify-between mb-4">
        <p className="text-gray-500 text-xs sm:text-sm font-medium tracking-wide uppercase">{label}</p>
        {icon && <div className="text-gray-600 shrink-0">{icon}</div>}
      </div>
      <div className="flex items-baseline gap-2">
        <p className={cn('text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight', accents[accent])}>
          {value}
        </p>
      </div>
      {sub && <p className="text-gray-500 text-xs mt-2 font-medium">{sub}</p>}
    </Card>
  )
}
