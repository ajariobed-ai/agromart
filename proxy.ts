import type { NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

/**
 * Next.js 16 renamed Middleware to Proxy. This refreshes the Supabase session
 * and handles optimistic redirects; pages and Server Actions still verify the
 * user and RLS still guards the data.
 */
export async function proxy(request: NextRequest) {
  return updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Run on everything except Next.js internals and static assets.
     */
    '/((?!_next/static|_next/image|favicon.ico|icon.svg|images/|icons/).*)',
  ],
}
