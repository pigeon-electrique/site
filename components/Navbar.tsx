'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useState, useRef, useEffect, useCallback } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {
  FiHome,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
  FiMessageSquare,
  FiMusic,
  FiFileText,
  FiShield,
} from 'react-icons/fi'
import { Role } from '@/types'
import { cn } from '@/lib/utils'

// Composant séparé pour le menu déroulant du profil
function ProfileDropdown({ session, onClose }: { session: any; onClose: () => void }) {
  const router = useRouter()

  const handleNavigation = useCallback((path: string) => {
    // Fermer le menu d'abord
    onClose()
    // Puis naviguer après un petit délai pour laisser le menu se fermer
    setTimeout(() => {
      router.push(path)
    }, 50)
  }, [router, onClose])

  const handleLogout = async () => {
    onClose()
    try {
      await fetch('/api/auth/force-logout', { method: 'POST' })
      await signOut({ redirect: false })
      
      // Supprimer tous les cookies
      const cookies = document.cookie.split(";")
      cookies.forEach((c) => {
        const eqPos = c.indexOf("=")
        const name = eqPos > -1 ? c.substr(0, eqPos).trim() : c.trim()
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;domain=${window.location.hostname};`
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;domain=.${window.location.hostname};`
      })
      
      localStorage.clear()
      sessionStorage.clear()
      window.location.href = '/?logout=' + Date.now()
    } catch (error) {
      console.error('Logout error:', error)
      localStorage.clear()
      sessionStorage.clear()
      window.location.href = '/?logout=' + Date.now()
    }
  }

  return (
    <div 
      className="absolute right-0 mt-2 w-56 bg-dark-light rounded-lg border border-dark-lighter shadow-xl py-2 z-50"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="px-4 py-3 border-b border-dark-lighter">
        <p className="text-white font-semibold">{session.user?.name}</p>
        <p className="text-gray-400 text-sm">{session.user?.email}</p>
      </div>
      <div
        onClick={() => handleNavigation('/profil')}
        className="w-full flex items-center space-x-3 px-4 py-2 text-gray-300 hover:bg-dark-lighter transition-colors cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleNavigation('/profil')
          }
        }}
      >
        <FiUser className="w-5 h-5" />
        <span>Profil</span>
      </div>
      <div
        onClick={() => handleNavigation('/tickets')}
        className="w-full flex items-center space-x-3 px-4 py-2 text-gray-300 hover:bg-dark-lighter transition-colors cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleNavigation('/tickets')
          }
        }}
      >
        <FiMessageSquare className="w-5 h-5" />
        <span>Tickets</span>
      </div>
      <button
        type="button"
        onClick={handleLogout}
        className="w-full flex items-center space-x-3 px-4 py-2 text-red-400 hover:bg-dark-lighter transition-colors text-left"
      >
        <FiLogOut className="w-5 h-5" />
        <span>Déconnexion</span>
      </button>
    </div>
  )
}

export default function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const desktopProfileRef = useRef<HTMLDivElement | null>(null)
  const mobileProfileRef = useRef<HTMLDivElement | null>(null)

  const role = (session?.user?.role as Role) || 'visitor'

  // Fermer le menu quand le pathname change
  useEffect(() => {
    setIsProfileOpen(false)
    setIsMenuOpen(false)
  }, [pathname])

  // Fermer le menu quand on clique en dehors
  useEffect(() => {
    if (!isProfileOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node | null

      const clickedInsideDesktop = desktopProfileRef.current?.contains(target ?? null)
      const clickedInsideMobile = mobileProfileRef.current?.contains(target ?? null)

      if (!clickedInsideDesktop && !clickedInsideMobile) {
        setIsProfileOpen(false)
      }
    }

    // Utiliser 'click' (pas 'mousedown') et pas la capture phase
    document.addEventListener('click', handleClickOutside)
    return () => {
      document.removeEventListener('click', handleClickOutside)
    }
  }, [isProfileOpen])

  const navLinks = [
    { href: '/', label: 'Accueil', icon: FiHome, public: true },
    { href: '/presentation', label: 'Présentation', icon: FiFileText, public: true },
    {
      href: process.env.NEXT_PUBLIC_DISCORD_URL || 'https://discord.gg/YjrWHjtqz2',
      label: 'Discord',
      icon: FiMessageSquare,
      public: true,
      external: true,
    },
  ]

  if (role !== 'visitor') {
    navLinks.push({ href: '/recrutement', label: 'Recrutement', icon: FiFileText, public: false })
  }

  if (['member', 'admin', 'owner'].includes(role)) {
    navLinks.push({ href: '/sons', label: 'Nos Sons', icon: FiMusic, public: false })
  }

  if (['admin', 'owner'].includes(role)) {
    navLinks.push({ href: '/admin', label: 'Administrateur', icon: FiShield, public: false })
  }

  const handleProfileToggle = useCallback(() => {
    setIsProfileOpen((prev) => !prev)
  }, [])

  const handleProfileClose = useCallback(() => {
    setIsProfileOpen(false)
  }, [])

  return (
    <nav className="bg-dark-light border-b border-dark-lighter sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center">
              <img src="/icon0.svg" alt="Logo du site" />
            </div>
            <span className="text-white font-bold text-xl">NotSoBad</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => {
              const Icon = link.icon
              const isActive = pathname === link.href

              if (link.external) {
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'flex items-center space-x-2 text-gray-300 hover:text-primary transition-colors',
                      isActive && 'text-primary'
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{link.label}</span>
                  </a>
                )
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'flex items-center space-x-2 text-gray-300 hover:text-primary transition-colors',
                    isActive && 'text-primary'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span>{link.label}</span>
                </Link>
              )
            })}
          </div>

          {/* Right side - Auth buttons or Profile */}
          <div className="hidden md:flex items-center space-x-4">
            {session ? (
              <div className="relative" ref={desktopProfileRef}>
                <button
                  type="button"
                  onClick={handleProfileToggle}
                  className="flex items-center space-x-2 focus:outline-none"
                  aria-expanded={isProfileOpen}
                  aria-haspopup="true"
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary">
                    {session.user?.image ? (
                      <img
                        src={session.user.image}
                        alt={session.user.name || 'User'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-primary flex items-center justify-center">
                        <span className="text-white font-semibold text-lg">
                          {(session.user?.name || 'U')[0].toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                </button>

                {isProfileOpen && (
                  <ProfileDropdown session={session} onClose={handleProfileClose} />
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-gray-300 hover:text-primary transition-colors"
                >
                  Connexion
                </Link>
                <Link href="/register" className="btn-primary">
                  Inscription
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-4">
            {session && (
              <div className="relative" ref={mobileProfileRef}>
                <button
                  type="button"
                  onClick={handleProfileToggle}
                  className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary"
                  aria-expanded={isProfileOpen}
                  aria-haspopup="true"
                >
                  {session.user?.image ? (
                    <img
                      src={session.user.image}
                      alt={session.user.name || 'User'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-primary flex items-center justify-center">
                      <span className="text-white font-semibold">
                        {(session.user?.name || 'U')[0].toUpperCase()}
                      </span>
                    </div>
                  )}
                </button>
                {isProfileOpen && (
                  <ProfileDropdown session={session} onClose={handleProfileClose} />
                )}
              </div>
            )}
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-300 hover:text-primary transition-colors"
              aria-expanded={isMenuOpen}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-dark-light border-t border-dark-lighter py-4">
          <div className="px-4 space-y-2">
            {navLinks.map((link) => {
              const Icon = link.icon
              const isActive = pathname === link.href

              if (link.external) {
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'flex items-center space-x-2 px-4 py-2 rounded-lg text-gray-300 hover:bg-dark-lighter transition-colors',
                      isActive && 'bg-dark-lighter text-primary'
                    )}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{link.label}</span>
                  </a>
                )
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'flex items-center space-x-2 px-4 py-2 rounded-lg text-gray-300 hover:bg-dark-lighter transition-colors',
                    isActive && 'bg-dark-lighter text-primary'
                  )}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Icon className="w-5 h-5" />
                  <span>{link.label}</span>
                </Link>
              )
            })}
            {!session && (
              <>
                <Link
                  href="/login"
                  className="block px-4 py-2 rounded-lg text-gray-300 hover:bg-dark-lighter transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Connexion
                </Link>
                <Link
                  href="/register"
                  className="block px-4 py-2 rounded-lg btn-primary text-center"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Inscription
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
