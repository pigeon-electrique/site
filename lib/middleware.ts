import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { Role } from '@/types'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function requireAuth(request: NextRequest) {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    return {
      error: true,
      redirect: NextResponse.redirect(new URL('/login', request.url)),
    }
  }
  
  return { error: false, session }
}

export async function requireRole(
  request: NextRequest,
  allowedRoles: Role[]
) {
  const authResult = await requireAuth(request)
  
  if (authResult.error) {
    return authResult
  }
  
  const userRole = authResult.session?.user?.role || 'visitor'
  
  if (!allowedRoles.includes(userRole as Role)) {
    return {
      error: true,
      redirect: NextResponse.redirect(new URL('/', request.url)),
    }
  }
  
  return { error: false, session: authResult.session }
}

export function getRoleHierarchy(role: Role): Role[] {
  const hierarchy: Record<Role, Role[]> = {
    visitor: ['visitor'],
    user: ['visitor', 'user'],
    member: ['visitor', 'user', 'member'],
    admin: ['visitor', 'user', 'member', 'admin'],
    owner: ['visitor', 'user', 'member', 'admin', 'owner'],
  }
  
  return hierarchy[role] || []
}

export function canAccess(userRole: Role, requiredRole: Role): boolean {
  const userHierarchy = getRoleHierarchy(userRole)
  return userHierarchy.includes(requiredRole)
}

