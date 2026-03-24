import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const { pathname } = request.nextUrl

  // Redirect to login if not authenticated
  const authRequired =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/admin')

  if (authRequired && !user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Dashboard and Admin protection
  if ((pathname.startsWith('/dashboard') || pathname.startsWith('/admin')) && user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, subscription_status')
      .eq('id', user.id)
      .single()

    // 1. Admin only routes
    if (pathname.startsWith('/admin') && profile?.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    // 2. Dashboard requires active subscription (bypass for admins)
    if (pathname.startsWith('/dashboard') && profile?.role !== 'admin') {
      if (profile?.subscription_status !== 'active') {
        return NextResponse.redirect(new URL('/subscribe', request.url))
      }
    }
    
    // 3. Prevent logged in users from going to /subscribe if already active
    if (pathname.startsWith('/subscribe') && profile?.subscription_status === 'active') {
       return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/subscribe/:path*'],
}
