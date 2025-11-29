import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Ticket from '@/lib/models/Ticket'
import User from '@/lib/models/User'
import Application from '@/lib/models/Application'
import { z } from 'zod'

const actionSchema = z.object({
  action: z.enum(['accept', 'refuse']),
})

export async function POST(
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
    const { action } = actionSchema.parse(body)

    await connectDB()

    if (!params.id || !/^[0-9a-fA-F]{24}$/.test(params.id)) {
      return NextResponse.json({ error: 'ID de ticket invalide' }, { status: 400 })
    }

    const ticket = await Ticket.findById(params.id).populate('userId')
    if (!ticket) {
      return NextResponse.json({ error: 'Ticket non trouvé' }, { status: 404 })
    }

    // Prepare automated message
    let adminMessage = ''

    if (action === 'accept') {
      // If there's an application pending for this user, accept it and promote
      const application = await Application.findOne({ userId: ticket.userId, status: 'pending' })
      if (application) {
        application.status = 'accepted'
        await application.save()

        await User.findByIdAndUpdate(ticket.userId, { role: 'member' })
      } else {
        // Promote anyway just in case
        await User.findByIdAndUpdate(ticket.userId, { role: 'member' })
      }

      adminMessage = 'Votre candidature a été acceptée. Félicitations !'
    } else if (action === 'refuse') {
      adminMessage = 'Votre candidature a été refusée. Merci pour votre intérêt.'
    }

    // Ajout correct du message admin (Mongoose gère _id et createdAt)
    // Utilise .push() et cast en any pour éviter l'erreur TypeScript, Mongoose gère les champs manquants
    ticket.messages.push({ userId: session.user.id, content: adminMessage } as any)
    await ticket.save()

    const populated = await Ticket.findById(ticket._id).populate('userId').populate('messages.userId')

    return NextResponse.json({ message: 'Action effectuée', ticket: populated })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Moderate ticket error:', error)
    return NextResponse.json({ error: 'Une erreur est survenue' }, { status: 500 })
  }
}
