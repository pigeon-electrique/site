import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Application from '@/lib/models/Application'
import Ticket from '@/lib/models/Ticket'
import User from '@/lib/models/User'
import { z } from 'zod'

// Webhook Discord
const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL || ''

async function sendDiscordEmbedLocal(user: any, ticket: any) {
    const embed = {
    title: `Nouvelle candidature de ${user.name || 'Utilisateur'}`,
    description:
      `Email: ${user.email || 'N/A'}\nID utilisateur: ${user._id || user.id || 'N/A'}\n\n` +
      `Historique de la candidature :\n` +
      (ticket.messages || []).map((m: any) => `• ${m.content}`).join('\n') + '\n',
    color: 0xFF6B35,
    timestamp: new Date().toISOString(),
    footer: { text: 'NotSoBad Faction' },
    fields: [
      // Empty field to create spacing between description and the following fields
      { name: '\u200b', value: '\u200b' },
      { name: 'Statut', value: ticket.status || 'pending', inline: true },
      { name: 'Lien admin', value: `[Voir le ticket](https://notsobad.xyz/admin/tickets/${ticket._id})`, inline: true },
    ],
  }

  const roleMention = '<@&1340638429733453893> <@&1340638429733453892> <@&1340638429733453891>'

  try {
    const res = await fetch(DISCORD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: roleMention, embeds: [embed] }),
    })
    const text = await res.text()
    if (!res.ok) {
      console.error('Discord webhook error (recrutement):', res.status, text)
    } else {
      console.log('Discord webhook sent (recrutement):', res.status, text)
    }
  } catch (err) {
    console.error('Discord webhook send failed (recrutement):', err)
  }
}

// Schéma complet des champs de candidature (validation serveur)
const applicationSchema = z.object({
  age: z.string().min(1).max(10),
  paladiumExperience: z.string().min(1).max(500),
  playtime: z.string().min(1).max(200),
  whyJoin: z.string().min(30).max(700),
  qualities: z.string().min(1).max(200),
  firstJob: z.string().max(200).optional(),
  discovery: z.string().min(5).max(500),
  previousFactions: z.string().min(10).max(300),
  micro: z.string().min(1).max(50),
  money: z.string().max(70).optional(),
  discord: z.string().min(1).max(70),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = applicationSchema.parse(body)

    await connectDB()

    // Vérifier si l'utilisateur a déjà une candidature en attente
    const existingApplication = await Application.findOne({
      userId: session.user.id,
      status: 'pending',
    })

    if (existingApplication) {
      return NextResponse.json(
        { error: 'Vous avez déjà une candidature en attente' },
        { status: 400 }
      )
    }

    // Créer les réponses formatées
    const answers = [
      { question: 'Quel âge as-tu ?', answer: validatedData.age },
      { question: 'Depuis combien de temps joue tu as Paladium ?', answer: validatedData.paladiumExperience },
      { question: 'Combien de temps joue tu par semaine ?', answer: validatedData.playtime },
      { question: 'Pourquoi souhaite tu rejoindre la NotSoBad ?', answer: validatedData.whyJoin },
      { question: 'Quels sont tes qualités ?', answer: validatedData.qualities },
      { question: 'Quels metier farm tu en premier ?', answer: validatedData.firstJob },
      { question: 'Comment as tu découvert/e notre faction ?', answer: validatedData.discovery },
      { question: 'Quelles-sont tes anciennes factions ?', answer: validatedData.previousFactions },
      { question: 'As tu un micro fonctionnelle ?', answer: validatedData.micro },
      { question: 'Combien de money possède tu en jeu ?', answer: validatedData.money },
      { question: 'Votre Discord', answer: validatedData.discord },
    ]

    // Créer la candidature
    const application = await Application.create({
      userId: session.user.id,
      answers,
      status: 'pending',
    })

    // Récupérer le pseudo de l'utilisateur
    const user = await User.findById(session.user.id)
    const userName = user?.name || session.user?.name || 'Utilisateur'

      // Créer le message formaté : question + saut de ligne + réponse, puis
      // un saut de ligne entre chaque paire (question/answer) pour lisibilité
      const formattedMessage = `Candidature de "${userName}"\n\n${answers
    .map((a: any, i: number) => `${i + 1}. ${a.question}\n${a.answer}`)
    .join('\n\n')}`

    // Créer un ticket automatiquement pour cette candidature
    const ticket = await Ticket.create({
      userId: session.user.id,
      status: 'pending',
      messages: [
        {
          userId: session.user.id,
          content: formattedMessage,
        },
      ],
    })

    // Envoi du webhook Discord pour notifier le staff
    try {
      const userDoc = await User.findById(session.user.id)
      await sendDiscordEmbedLocal(userDoc || { name: userName, email: user?.email }, ticket)
    } catch (err) {
      console.error('Erreur lors de l\'envoi du webhook recrutement:', err)
    }

    return NextResponse.json(
      {
        message: 'Candidature envoyée avec succès',
        applicationId: application._id,
        ticketId: ticket._id,
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Application error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue' },
      { status: 500 }
    )
  }
}

