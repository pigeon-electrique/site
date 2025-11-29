"use client"

import { SessionProvider, useSession } from 'next-auth/react'
import { ReactNode, useEffect } from 'react'

function IPUpdater() {
  const { data: session } = useSession()

  useEffect(() => {
    if (!session?.user?.id) return

    // Appel serveur pour enregistrer/mettre à jour l'IP côté backend et lastLogin
    // On fait cet appel à chaque chargement de session pour que `lastLogin` reflète
    // la dernière visite de l'utilisateur.
    fetch('/api/user/update-ip', { method: 'POST' }).catch(() => {})
  }, [session])

  return null
}

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider
      refetchInterval={5 * 60} // Rafraîchir la session toutes les 5 minutes
      refetchOnWindowFocus={true} // Rafraîchir quand la fenêtre reprend le focus
    >
      <IPUpdater />
      {children}
    </SessionProvider>
  )
}

