'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function RefreshSessionPage() {
  const { data: session, update } = useSession()
  const router = useRouter()

  useEffect(() => {
    const refreshSession = async () => {
      await update()
      router.push('/')
    }
    refreshSession()
  }, [update, router])

  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-300">Mise à jour de la session...</p>
      </div>
    </main>
  )
}

