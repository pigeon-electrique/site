// Ajout du webhook Discord
const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL || ''

import type { UserDocument } from '@/lib/models/User'
import type { TicketDocument } from '@/lib/models/Ticket'

async function sendDiscordEmbed({ user, ticket }: { user: UserDocument, ticket: TicketDocument }) {
  // Format de l'embed
  const embed = {
    title: `Nouveau ticket de ${user.name}`,
    description: `Un nouvel utilisateur a créé un ticket !\n\n**Email :** ${user.email}\n**ID utilisateur :** ${user._id}\n\n` +
      `**Historique de la candidature :**\n` +
      ticket.messages.map((msg: { content: string }, i: number) => `• ${msg.content}`).join('\n'),
    color: 0xFF6B35,
    timestamp: new Date().toISOString(),
    footer: {
      text: 'NotSoBad Faction',
    },
    fields: [
      // Empty field to create spacing between description and the following fields
      {
        name: 'Statut',
        value: ticket.status,
        inline: true,
      },
      {
        name: 'Lien admin',
        value: `[Voir le ticket](https://notsobad.xyz/admin/tickets/${ticket._id})`,
        inline: true,
      },
    ],
  }

  // Mention de rôle (à personnaliser)
  const roleMention = '<@&1340638429733453893> <@&1340638429733453892> <@&1340638429733453891>' // Remplace ROLE_ID par l'ID du rôle Discord à ping

  const res = await fetch(DISCORD_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content: roleMention,
      embeds: [embed],
    }),
  })
  const text = await res.text()
  if (!res.ok) {
    console.error('Discord webhook error:', res.status, text)
  } else {
    console.log('Discord webhook sent:', res.status, text)
  }
}
export async function POST(request: NextRequest) {
  console.log('API POST /api/tickets called')
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    await connectDB()

    const user = await User.findById(session.user.id)
    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 })
    }

    const body = await request.json()
    // body: { content: string }
    if (!body.content || typeof body.content !== 'string') {
      return NextResponse.json({ error: 'Message requis' }, { status: 400 })
    }

    // Vérifie s'il existe déjà un ticket en attente ou en cours
    const existing = await Ticket.findOne({
      userId: user._id,
      status: { $in: ['pending', 'in_progress'] },
    })
    if (existing) {
      return NextResponse.json({ error: 'Vous avez déjà un ticket en attente ou en cours.' }, { status: 400 })
    }

    // Crée le ticket avec le premier message
    const ticket = await Ticket.create({
      userId: user._id,
      status: 'pending',
      messages: [{ userId: user._id, content: body.content }],
    })

    console.log('Envoi du webhook Discord...')
    // Envoi du webhook Discord
    try {
      await sendDiscordEmbed({ user, ticket })
    } catch (err) {
      console.error('Erreur webhook Discord:', err)
    }

    return NextResponse.json({ ticket })
  } catch (error) {
    console.error('Ticket creation error:', error)
    return NextResponse.json({ error: 'Une erreur est survenue' }, { status: 500 })
  }
}
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Ticket from '@/lib/models/Ticket'
import User from '@/lib/models/User'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    await connectDB()

    const tickets = await Ticket.find({ userId: session.user.id })
      .populate('userId', 'name email image role')
      .populate('messages.userId', 'name email image role')
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({ tickets })
  } catch (error) {
    console.error('Tickets fetch error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue' },
      { status: 500 }
    )
  }
}

