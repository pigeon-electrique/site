export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Music from '@/lib/models/Music'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const role = session.user?.role
    if (!['member', 'admin', 'owner'].includes(role || '')) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    await connectDB()

    const musics = await Music.find().sort({ createdAt: -1 }).lean()

    return NextResponse.json({ musics })
  } catch (error) {
    console.error('Musics fetch error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue' },
      { status: 500 }
    )
  }
}

