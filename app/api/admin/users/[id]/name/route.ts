import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'
import { z } from 'zod'

const nameSchema = z.object({
  name: z.string().min(3, 'Le pseudo doit contenir au moins 3 caractères').max(50).regex(/^[a-zA-Z0-9_-]+$/, 'Le pseudo ne peut contenir que des lettres, chiffres, tirets et underscores'),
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
    const validatedData = nameSchema.parse(body)

    await connectDB()

    // Valider l'ID MongoDB
    if (!params.id || !/^[0-9a-fA-F]{24}$/.test(params.id)) {
      return NextResponse.json({ error: 'ID utilisateur invalide' }, { status: 400 })
    }

    // Vérifier si le pseudo est déjà utilisé
    const existingUser = await User.findOne({
      name: validatedData.name,
      _id: { $ne: params.id },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Ce pseudo est déjà utilisé' },
        { status: 400 }
      )
    }

    const user = await User.findByIdAndUpdate(
      params.id,
      { name: validatedData.name },
      { new: true }
    ).select('-password')

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 })
    }

    return NextResponse.json({
      message: 'Pseudo mis à jour avec succès',
      user,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Name update error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue' },
      { status: 500 }
    )
  }
}

