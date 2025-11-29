export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const filePath = searchParams.get('path')

    if (!filePath) {
      return NextResponse.json({ error: 'Chemin du fichier requis' }, { status: 400 })
    }

    // Sécuriser le chemin pour éviter les accès non autorisés
    if (filePath.includes('..') || !filePath.startsWith('/uploads/musiques/')) {
      return NextResponse.json({ error: 'Chemin invalide' }, { status: 400 })
    }

    // Chemin complet du fichier
    const fullPath = join(process.cwd(), filePath)

    // Vérifier que le fichier existe
    if (!existsSync(fullPath)) {
      return NextResponse.json({ error: 'Fichier non trouvé' }, { status: 404 })
    }

    // Lire le fichier
    const fileBuffer = await readFile(fullPath)

    // Retourner le fichier avec les bons headers
    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': fileBuffer.length.toString(),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch (error) {
    console.error('Music file serve error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue' },
      { status: 500 }
    )
  }
}

