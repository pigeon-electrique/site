import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Music from '@/lib/models/Music'
import { z } from 'zod'

const musicSchema = z.object({
  title: z.string().min(1, 'Le titre est requis').max(200),
  filePath: z.string().min(1, 'Le chemin du fichier est requis').max(500),
  duration: z.number().min(1, 'La durée doit être supérieure à 0').max(3600, 'La durée ne peut pas dépasser 1 heure'),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    if (session.user?.role !== 'owner') {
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

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    if (session.user?.role !== 'owner') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const body = await request.json()
    const validatedData = musicSchema.parse(body)

    await connectDB()

    const music = await Music.create({
      title: validatedData.title,
      artist: 'NotSoBad', // Artiste par défaut
      url: validatedData.filePath, // Stocker le chemin du fichier dans url
      duration: validatedData.duration,
      contributor: session.user.name || 'Admin',
      contributorId: session.user.id,
    })

    return NextResponse.json(
      {
        message: 'Musique ajoutée avec succès',
        music,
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

    console.error('Music create error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue' },
      { status: 500 }
    )
  }
}

