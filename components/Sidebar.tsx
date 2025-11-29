'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import { FiUser, FiMessageSquare, FiLogOut } from 'react-icons/fi'
import { signOut } from 'next-auth/react'
import { cn } from '@/lib/utils'

export default function Sidebar() {
  const { data: session } = useSession()
  const pathname = usePathname()

  const handleLogout = async () => {
    try {
      // Essayer signOut d'abord
      await signOut({ redirect: false })
      
      // Supprimer les cookies manuellement
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/")
      })
      
      // Rediriger manuellement
      window.location.href = '/'
    } catch (error) {
      console.error('Logout error:', error)
      // Fallback : redirection directe
      window.location.href = '/'
    }
  }

  const menuItems = [
    {
      href: '/profil',
      label: 'Profil',
      icon: FiUser,
    },
    {
      href: '/tickets',
      label: 'Tickets',
      icon: FiMessageSquare,
    },
  ]

  return (
    <aside className="w-64 bg-dark-light border-r border-dark-lighter min-h-full p-6">
      <div className="space-y-6">
        {/* User Profile */}
        <div className="flex flex-col items-center space-y-4 pb-6 border-b border-dark-lighter">
          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary">
            {session?.user?.image ? (
              <img
                src={session.user.image}
                alt={session.user.name || 'User'}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-primary flex items-center justify-center">
                <span className="text-white font-semibold text-2xl">
                  {(session?.user?.name || 'U')[0].toUpperCase()}
                </span>
              </div>
            )}
          </div>
          <div className="text-center">
            <p className="text-white font-semibold text-lg">
              {session?.user?.name}
            </p>
            <p className="text-gray-400 text-sm">{session?.user?.email}</p>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors',
                  isActive
                    ? 'bg-primary text-white'
                    : 'text-gray-300 hover:bg-dark-lighter'
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-400 hover:bg-dark-lighter transition-colors"
        >
          <FiLogOut className="w-5 h-5" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  )
}

