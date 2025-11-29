export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Ticket from '@/lib/models/Ticket'
import { TicketStatus } from '@/types'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const role = session.user?.role
    if (!['admin', 'owner'].includes(role || '')) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') as TicketStatus | null

    await connectDB()

    const query: any = {}
    if (status) {
      query.status = status
    }

    const tickets = await Ticket.find(query)
      .populate('userId', 'name email image role')
      .populate('messages.userId', 'name email image role')
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({ tickets })
  } catch (error) {
    console.error('Admin tickets fetch error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue' },
      { status: 500 }
    )
  }
}

