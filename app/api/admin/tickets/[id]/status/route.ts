import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Ticket from '@/lib/models/Ticket'
import User from '@/lib/models/User'
import Application from '@/lib/models/Application'
import { TicketStatus } from '@/types'
import { z } from 'zod'

const statusSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'archived', 'closed']),
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const role = session.user?.role
    if (!['admin', 'owner'].includes(role || '')) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const body = await request.json()
    const validatedData = statusSchema.parse(body)

    await connectDB()

    // Valider l'ID MongoDB
    if (!params.id || !/^[0-9a-fA-F]{24}$/.test(params.id)) {
      return NextResponse.json({ error: 'ID de ticket invalide' }, { status: 400 })
    }

    const ticket = await Ticket.findById(params.id).populate('userId')

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket non trouvé' }, { status: 404 })
    }

    // NE PAS promouvoir l'utilisateur lors du passage en in_progress
    // La promotion au rôle member doit se faire uniquement via la route /moderate avec action 'accept'.

    ticket.status = validatedData.status
    await ticket.save()

    // Si le ticket est fermé ou archivé, mettre la candidature associée à 'rejected' si elle est encore 'pending'
    if (["closed", "archived"].includes(validatedData.status)) {
      const application = await Application.findOne({
        userId: ticket.userId,
        status: "pending",
      })
      if (application) {
        application.status = "rejected"
        await application.save()
      }
    }

    return NextResponse.json({
      message: 'Statut mis à jour avec succès',
      ticket,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Ticket status update error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue' },
      { status: 500 }
    )
  }
}

