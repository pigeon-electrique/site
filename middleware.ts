import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const path = req.nextUrl.pathname

    // Allow requests for static assets and the favicon to bypass auth
    if (
      path.startsWith('/favicon') ||
      path.startsWith('/_next') ||
      path.startsWith('/uploads') ||
      /\.(?:svg|png|jpg|jpeg|gif|webp|ico)$/.test(path)
    ) {
      return NextResponse.next()
    }
    // Routes publiques
    const publicRoutes = ['/', '/presentation', '/login', '/register', '/logout']
    if (publicRoutes.includes(path)) {
      return NextResponse.next()
    }

    // Routes nécessitant une authentification
    if (!token) {
      if (path.startsWith('/api/')) {
        return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
      }
      return NextResponse.redirect(new URL('/login', req.url))
    }

    const role = token.role as string

    // Routes admin/owner uniquement
    if (path.startsWith('/admin') && role !== 'admin' && role !== 'owner') {
      return NextResponse.redirect(new URL('/', req.url))
    }

    // Routes owner uniquement
    if (
      (path.startsWith('/admin/roles') || path.startsWith('/admin/musics')) &&
      role !== 'owner'
    ) {
      return NextResponse.redirect(new URL('/admin', req.url))
    }

    // Route sons - member, admin, owner uniquement
    if (path === '/sons' && !['member', 'admin', 'owner'].includes(role)) {
      return NextResponse.redirect(new URL('/', req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname
        
        // Routes publiques
        const publicRoutes = ['/', '/presentation', '/login', '/register', '/logout']
        if (publicRoutes.includes(path)) {
          return true
        }

        // Routes nécessitant une authentification
        return !!token
      },
    },
  }
)

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

