import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Music from '@/lib/models/Music'
import { unlink } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'
import { z } from 'zod'

const musicSchema = z.object({
  title: z.string().min(1).max(200).optional(),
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

    if (session.user?.role !== 'owner') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const body = await request.json()
    const validatedData = musicSchema.parse(body)

    await connectDB()

    // Valider l'ID MongoDB
    if (!params.id || !/^[0-9a-fA-F]{24}$/.test(params.id)) {
      return NextResponse.json({ error: 'ID musique invalide' }, { status: 400 })
    }

    const music = await Music.findByIdAndUpdate(
      params.id,
      validatedData,
      { new: true }
    )

    if (!music) {
      return NextResponse.json({ error: 'Musique non trouvée' }, { status: 404 })
    }

    return NextResponse.json({
      message: 'Musique mise à jour avec succès',
      music,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Music update error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    if (session.user?.role !== 'owner') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    await connectDB()

    // Valider l'ID MongoDB
    if (!params.id || !/^[0-9a-fA-F]{24}$/.test(params.id)) {
      return NextResponse.json({ error: 'ID musique invalide' }, { status: 400 })
    }

    const music = await Music.findById(params.id)

    if (!music) {
      return NextResponse.json({ error: 'Musique non trouvée' }, { status: 404 })
    }

    // Supprimer le fichier physique s'il existe
    if (music.url && music.url.startsWith('/uploads/musiques/')) {
      const filePath = join(process.cwd(), music.url)
      if (existsSync(filePath)) {
        try {
          await unlink(filePath)
        } catch (error) {
          console.error('Error deleting file:', error)
          // On continue même si la suppression du fichier échoue
        }
      }
    }

    // Supprimer de la base de données
    await Music.findByIdAndDelete(params.id)

    return NextResponse.json({
      message: 'Musique supprimée avec succès',
    })
  } catch (error) {
    console.error('Music delete error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue' },
      { status: 500 }
    )
  }
}

