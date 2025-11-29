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

    await connectDB()

    // Récupérer l'IP depuis les headers (X-Forwarded-For, X-Real-IP, CF-Connecting-IP)
    const ipHeader =
      request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      request.headers.get('cf-connecting-ip') ||
      ''

    // x-forwarded-for peut contenir une liste d'IPs. On préfère la première IP publique
    const ips = ipHeader ? ipHeader.split(',').map((s) => s.trim()).filter(Boolean) : []

    const isPrivateIp = (ip: string) => {
      if (!ip) return true
      // IPv4 private ranges and localhost
      if (/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/.test(ip)) return true
      // IPv6 localhost and unique/local addresses
      if (ip === '::1' || ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe80')) return true
      return false
    }

    let ipAddress = 'unknown'
    if (ips.length > 0) {
      // Cherche d'abord une IP publique
      const publicIp = ips.find((i) => !isPrivateIp(i))
      ipAddress = publicIp || ips[0]
    }

    await User.findByIdAndUpdate(session.user.id, {
      ipAddress,
      lastLogin: new Date(),
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('update-ip error', err)
    return NextResponse.json({ error: 'Erreur' }, { status: 500 })
  }
}
