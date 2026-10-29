import { NextResponse, type NextRequest } from 'next/server'

/**
 * Authentication is checked by Neon Auth in the server layouts and actions.
 * Keep this proxy free of browser/database clients; it only forwards requests.
 */
export function proxy(_request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg|images/|icons/).*)'],
}
