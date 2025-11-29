import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('image') as File

    if (!file) {
      return NextResponse.json(
        { error: 'Aucun fichier fourni' },
        { status: 400 }
      )
    }

    // Pour l'instant, on stocke juste l'URL de l'image
    // Dans un vrai projet, vous devriez uploader l'image vers un service comme Cloudinary, AWS S3, etc.
    // Ici, on va juste accepter une URL ou utiliser un service d'upload
    
    // Pour simplifier, on va juste mettre à jour avec une URL placeholder
    // Vous devrez implémenter l'upload réel selon votre besoin
    
    await connectDB()

    // Pour l'instant, on retourne une erreur car l'upload d'image nécessite un service externe
    // Vous pouvez utiliser des services comme Cloudinary, ImgBB, ou stocker directement dans MongoDB (base64)
    
    return NextResponse.json(
      { error: 'Upload d\'image non implémenté. Veuillez utiliser un service externe comme Cloudinary.' },
      { status: 501 }
    )
  } catch (error) {
    console.error('Avatar upload error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue' },
      { status: 500 }
    )
  }
}

