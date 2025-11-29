'use client'

import { useEffect } from 'react'
import { signOut } from 'next-auth/react'

export default function LogoutPage() {
  useEffect(() => {
    const logout = async () => {
      try {
        // Appeler l'API de déconnexion forcée
        await fetch('/api/auth/force-logout', { method: 'POST' })
        
        // Essayer signOut
        await signOut({ redirect: false })
        
        // Supprimer tous les cookies manuellement
        const cookies = document.cookie.split(";")
        cookies.forEach((c) => {
          const eqPos = c.indexOf("=")
          const name = eqPos > -1 ? c.substr(0, eqPos).trim() : c.trim()
          // Supprimer le cookie avec tous les domaines possibles
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;domain=${window.location.hostname};`
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;domain=.${window.location.hostname};`
        })
        
        // Supprimer le localStorage et sessionStorage
        localStorage.clear()
        sessionStorage.clear()
        
        // Rediriger avec un timestamp pour forcer le rechargement
        window.location.href = '/?logout=' + Date.now()
      } catch (error) {
        console.error('Logout error:', error)
        // Fallback : redirection directe avec nettoyage
        localStorage.clear()
        sessionStorage.clear()
        window.location.href = '/?logout=' + Date.now()
      }
    }
    
    logout()
  }, [])

  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-300">Déconnexion en cours...</p>
      </div>
    </main>
  )
}

