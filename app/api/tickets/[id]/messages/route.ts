import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Ticket from '@/lib/models/Ticket'
import { z } from 'zod'
import sanitizeHtml from 'sanitize-html'

const messageSchema = z.object({
  content: z.string().min(1, 'Le message ne peut pas être vide').max(5000, 'Le message est trop long'),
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

    const body = await request.json()
    const validatedData = messageSchema.parse(body)

    await connectDB()

    // Valider l'ID MongoDB
    if (!params.id || !/^[0-9a-fA-F]{24}$/.test(params.id)) {
      return NextResponse.json({ error: 'ID de ticket invalide' }, { status: 400 })
    }

    const ticket = await Ticket.findById(params.id)

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket non trouvé' }, { status: 404 })
    }

    // Vérifier que l'utilisateur est propriétaire du ticket ou admin/owner
    if (
      ticket.userId.toString() !== session.user.id &&
      !['admin', 'owner'].includes(session.user.role || '')
    ) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 403 })
    }

    // Vérifier que le ticket est en cours
    if (ticket.status !== 'in_progress') {
      return NextResponse.json(
        { error: 'Ce ticket n\'est pas ouvert pour les messages' },
        { status: 400 }
      )
    }

    // Allow a limited set of HTML and sanitize it
    const sanitizedContent = sanitizeHtml(validatedData.content, {
      allowedTags: ['b', 'i', 'em', 'strong', 'a', 'br', 'p', 'ul', 'ol', 'li'],
      allowedAttributes: {
        a: ['href', 'target', 'rel'],
      },
      allowedSchemes: ['http', 'https', 'mailto'],
      transformTags: {
        'a': sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer' })
      }
    }).trim()

    // Ajouter le message
    ticket.messages.push({
      userId: session.user.id,
      content: sanitizedContent,
    } as any)

    await ticket.save()

    // Populate pour retourner les données complètes (inclure le rôle pour l'UI)
    await ticket.populate('messages.userId', 'name email image role')

    return NextResponse.json({
      message: 'Message envoyé avec succès',
      ticket,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Message send error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue' },
      { status: 500 }
    )
  }
}

