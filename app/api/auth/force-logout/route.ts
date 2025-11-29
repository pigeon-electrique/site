import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // Supprimer tous les cookies NextAuth
    const response = NextResponse.json({ message: 'Déconnexion forcée réussie' })
    
    // Supprimer tous les cookies possibles avec tous les domaines
    const cookieNames = [
      'next-auth.session-token',
      '__Secure-next-auth.session-token',
      'next-auth.csrf-token',
      '__Secure-next-auth.csrf-token',
      '__Host-next-auth.csrf-token',
      'next-auth.callback-url',
      'next-auth.pkce.code_verifier',
      'next-auth.state',
    ]
    
    const hostname = request.headers.get('host')?.split(':')[0] || 'localhost'
    
    cookieNames.forEach((name) => {
      // Supprimer avec path=/
      response.cookies.delete(name)
      response.cookies.set(name, '', {
        expires: new Date(0),
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      })
      
      // Supprimer avec domain spécifique
      response.cookies.set(name, '', {
        expires: new Date(0),
        path: '/',
        domain: hostname,
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      })
      
      // Supprimer avec domain avec point
      if (hostname !== 'localhost') {
        response.cookies.set(name, '', {
          expires: new Date(0),
          path: '/',
          domain: `.${hostname}`,
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
        })
      }
    })
    
    return response
  } catch (error) {
    console.error('Force logout error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la déconnexion forcée' },
      { status: 500 }
    )
  }
}

