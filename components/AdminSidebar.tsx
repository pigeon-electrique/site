'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, usePathname } from 'next/navigation'
import { FiMessageSquare, FiUsers, FiMusic, FiChevronDown, FiChevronUp } from 'react-icons/fi'
import { cn } from '@/lib/utils'

interface AdminSidebarProps {
  activeCategory?: string
  onCategoryChange?: (category: string) => void
}

export default function AdminSidebar({ activeCategory = 'pending', onCategoryChange }: AdminSidebarProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const [isTicketsOpen, setIsTicketsOpen] = useState(true)
  const [isOwnerOpen, setIsOwnerOpen] = useState(false)

  const isOwner = session?.user?.role === 'owner'

  // Keep Owner category open when currently on its subpages (roles/musics)
  useEffect(() => {
    if (!pathname) return
    if (pathname.startsWith('/admin/roles') || pathname.startsWith('/admin/musics')) {
      setIsOwnerOpen(true)
    }
  }, [pathname])

  const ticketCategories = [
    { id: 'pending', label: 'Tickets en attente' },
    { id: 'in_progress', label: 'Tickets en cours' },
    { id: 'archived', label: 'Tickets Archivé' },
  ]

  return (
    <aside className="w-64 bg-dark-light border-r border-dark-lighter min-h-full p-6">
      <div className="space-y-4">
        {/* Tickets Category */}
        <div>
          <button
            onClick={() => setIsTicketsOpen(!isTicketsOpen)}
            className="w-full flex items-center justify-between text-white font-semibold mb-2"
          >
            <span className="flex items-center space-x-2">
              <FiMessageSquare className="w-5 h-5" />
              <span>Tickets</span>
            </span>
            {isTicketsOpen ? (
              <FiChevronUp className="w-5 h-5" />
            ) : (
              <FiChevronDown className="w-5 h-5" />
            )}
          </button>
          {isTicketsOpen && (
            <div className="space-y-1 ml-7">
              {ticketCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => {
                    if (onCategoryChange) {
                      // If parent passed a handler, use it
                      onCategoryChange(category.id)
                      return
                    }

                    // Otherwise, navigate to /admin (no query) so admin page loads normally
                    router.push('/admin')
                  }}
                  className={cn(
                    'w-full text-left px-4 py-2 rounded-lg transition-colors',
                    activeCategory === category.id
                      ? 'bg-primary text-white'
                      : 'text-gray-300 hover:bg-dark-lighter'
                  )}
                >
                  {category.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Owner Category */}
        {isOwner && (
          <div>
            <button
              onClick={() => setIsOwnerOpen(!isOwnerOpen)}
              className="w-full flex items-center justify-between text-white font-semibold mb-2"
            >
              <span className="flex items-center space-x-2">
                <FiUsers className="w-5 h-5" />
                <span>Owner</span>
              </span>
              {isOwnerOpen ? (
                <FiChevronUp className="w-5 h-5" />
              ) : (
                <FiChevronDown className="w-5 h-5" />
              )}
            </button>
            {isOwnerOpen && (
              <div className="space-y-1 ml-7">
                <button
                  onClick={() => router.push('/admin/roles')}
                  className="w-full text-left px-4 py-2 rounded-lg text-gray-300 hover:bg-dark-lighter transition-colors"
                >
                  Gestion des rôles
                </button>
                <button
                  onClick={() => router.push('/admin/musics')}
                  className="w-full text-left px-4 py-2 rounded-lg text-gray-300 hover:bg-dark-lighter transition-colors"
                >
                  Gestion des musiques
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}

