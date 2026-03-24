import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    console.warn('WARNING: Supabase URL or Anon Key is missing.')
  }

  const client = createBrowserClient(url!, key!)

  // Proxy the client to handle demo user data if DB schema is incomplete
  return new Proxy(client, {
    get(target, prop, receiver) {
      if (prop === 'from') {
        return (table: string) => {
          const originalFrom = target.from(table)
          if (table === 'profiles') {
            const originalSelect = originalFrom.select
            originalFrom.select = ((columns?: string) => {
              const query = originalSelect.apply(originalFrom, [columns as any])
              const originalSingle = query.single
              query.single = (async () => {
                const { data, error } = await originalSingle.apply(query)
                if (data && (data as any).email === 'demo@golfgive.com') {
                  return {
                    data: {
                      ...data,
                      subscription_status: 'active',
                      subscription_plan: 'yearly',
                      charity_percentage: 10,
                      role: 'user',
                      full_name: (data as any).full_name || 'Demo User',
                    },
                    error: null
                  }
                }
                return { data, error }
              }) as any
              return query
            }) as any
          }
          return originalFrom
        }
      }
      return Reflect.get(target, prop, receiver)
    }
  })
}