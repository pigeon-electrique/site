'use client'

export const dynamic = 'force-dynamic'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useRef } from 'react'
import AdminSidebar from '@/components/AdminSidebar'
import { TicketStatus } from '@/types'
import { formatDateTime } from '@/lib/utils'
import { FiClock, FiMessageSquare, FiArchive, FiXCircle, FiCheck, FiX } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function AdminPage() {
  const messagesRef = useRef<HTMLDivElement | null>(null)
  const { data: session } = useSession()
  const router = useRouter()
  const [activeCategory, setActiveCategory] = useState<string>('pending')
  const [tickets, setTickets] = useState<any[]>([])
  const [selectedTicket, setSelectedTicket] = useState<any>(null)
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // read query params from window.location in effect to avoid CSR bailout during prerender

  useEffect(() => {
    // Read status from querystring if present (client-side only)
    const status = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('status') : null
    if (status) setActiveCategory(status)

    // Wait while session is loading (undefined). If null -> not authenticated.
    if (session === undefined) return
    if (session === null) {
      router.push('/login')
      return
    }

    const role = session.user?.role
    if (!['admin', 'owner'].includes(role || '')) {
      router.push('/')
      return
    }

    fetchTickets()
  }, [session, router, activeCategory])

  // Disable body scroll to avoid small page scrollbar while in admin panel
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const fetchTickets = async () => {
    try {
      const response = await fetch(`/api/admin/tickets?status=${activeCategory}`)
      const data = await response.json()

      if (response.ok) {
        setTickets(data.tickets || [])
        if (data.tickets && data.tickets.length > 0 && !selectedTicket) {
          setSelectedTicket(data.tickets[0])
        } else if (data.tickets.length === 0) {
          setSelectedTicket(null)
        }
        return data.tickets || []
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des tickets')
    }
    return []
  }

  const handleSelectTicket = (ticket: any) => {
    setSelectedTicket(ticket)
    setMessage('')
      // Scroll to bottom after ticket selection
      setTimeout(() => {
        if (messagesRef.current) {
          messagesRef.current.scrollTop = messagesRef.current.scrollHeight
        }
      }, 50)
  }

  const handleStatusChange = async (ticketId: string, newStatus: TicketStatus) => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/admin/tickets/${ticketId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Statut mis à jour')
        // If not closing, follow the ticket by switching the active category
        if (newStatus !== 'closed') {
          setActiveCategory(newStatus)
        }

        // Refresh tickets and keep the same selected ticket if present
        const fresh = await fetchTickets()
        const updatedTicket = fresh.find((t: any) => t._id === ticketId)
        if (updatedTicket) setSelectedTicket(updatedTicket)
      } else {
        toast.error(data.error || 'Erreur')
      }
    } catch (error) {
      toast.error('Erreur')
    } finally {
      setIsLoading(false)
    }
  }

  const handleModerate = async (ticketId: string, action: 'accept' | 'refuse') => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/admin/tickets/${ticketId}/moderate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Action effectuée')
        // Refresh list but keep same activeCategory; ticket status not changed
        await fetchTickets()
        // Refresh selectedTicket if it's the same
        const fresh = await fetchTickets()
        const updated = fresh.find((t: any) => t._id === ticketId)
        if (updated) setSelectedTicket(updated)
      } else {
        toast.error(data.error || 'Erreur')
      }
    } catch (error) {
      toast.error('Erreur')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!message.trim() || !selectedTicket) return

    setIsLoading(true)
    try {
      // If admin writes and ticket isn't already in progress, move it to in_progress
      if (selectedTicket.status !== 'in_progress') {
        try {
          const statusResp = await fetch(`/api/admin/tickets/${selectedTicket._id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'in_progress' }),
          })

          if (statusResp.ok) {
            // refresh tickets so it appears in "en cours" and follow the ticket
            setActiveCategory('in_progress')
            await fetchTickets()
          }
        } catch (e) {
          // ignore, we'll still try to send the message afterwards
          console.error('Failed to auto-update status to in_progress before sending message', e)
        }
      }

      const response = await fetch(`/api/tickets/${selectedTicket._id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: message }),
      })

      const data = await response.json()

      if (response.ok) {
        setMessage('')
        toast.success('Message envoyé')
        const fresh = await fetchTickets()
        const updatedTicket = fresh.find((t: any) => t._id === selectedTicket._id)
        if (updatedTicket) setSelectedTicket(updatedTicket)
          // Scroll to bottom after sending message
          setTimeout(() => {
            if (messagesRef.current) {
              messagesRef.current.scrollTop = messagesRef.current.scrollHeight
            }
          }, 50)
      } else {
        toast.error(data.error || 'Erreur')
      }
    } catch (error) {
      toast.error('Erreur')
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusIcon = (status: TicketStatus) => {
    switch (status) {
      case 'pending':
        return <FiClock className="w-4 h-4 text-yellow-500" />
      case 'in_progress':
        return <FiMessageSquare className="w-4 h-4 text-blue-500" />
      case 'archived':
        return <FiArchive className="w-4 h-4 text-gray-500" />
      case 'closed':
        return <FiXCircle className="w-4 h-4 text-red-500" />
    }
  }

  const getStatusLabel = (status: TicketStatus) => {
    switch (status) {
      case 'pending':
        return 'En attente'
      case 'in_progress':
        return 'En cours'
      case 'archived':
        return 'Archivé'
      case 'closed':
        return 'Fermé'
      default:
        return status
    }
  }

  if (!session || !['admin', 'owner'].includes(session.user?.role || '')) {
    return null
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      <AdminSidebar activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
      <main className="flex-1 flex">
        {/* Tickets List */}
        <div className="w-80 border-r border-dark-lighter bg-dark-light p-4 overflow-y-auto h-full">
          <h2 className="text-xl font-semibold text-white mb-4">
            Tickets {activeCategory === 'pending' && 'en attente'}
            {activeCategory === 'in_progress' && 'en cours'}
            {activeCategory === 'archived' && 'archivés'}
          </h2>
          <div className="space-y-2">
            {tickets.length === 0 ? (
              <p className="text-gray-400 text-sm">Aucun ticket</p>
            ) : (
              tickets.map((ticket) => (
                <button
                  key={ticket._id}
                  onClick={() => handleSelectTicket(ticket)}
                  className={`w-full text-left p-4 rounded-lg border transition-colors ${
                    selectedTicket?._id === ticket._id
                      ? 'bg-primary/20 border-primary'
                      : 'bg-dark-lighter border-dark-lighter hover:bg-dark-lighter/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-semibold text-sm">
                      Ticket #{ticket._id.toString().slice(-6)}
                    </span>
                    {getStatusIcon(ticket.status)}
                  </div>
                  <p className="text-gray-400 text-xs mb-1">
                    {ticket.user?.name || 'Utilisateur'}
                  </p>
                  <p className="text-gray-400 text-xs mb-1">{getStatusLabel(ticket.status)}</p>
                  <p className="text-gray-500 text-xs">
                    {formatDateTime(ticket.createdAt)}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Ticket Details */}
        <div className="flex-1 flex flex-col h-full">
          {selectedTicket ? (
            <>
              {/* Header */}
              <div className="border-b border-dark-lighter bg-dark-light p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-2">
                      Ticket #{selectedTicket._id.toString().slice(-6)}
                    </h2>
                      <div className="flex items-center space-x-4">
                        <span className="text-gray-400 text-sm">{selectedTicket.user?.name || 'Utilisateur'}</span>
                        <span className="text-gray-500 text-sm">{formatDateTime(selectedTicket.createdAt)}</span>
                      </div>
                  </div>
                    <div className="flex items-center space-x-2">
                    {selectedTicket.status === 'in_progress' && (
                      <>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleModerate(selectedTicket._id, 'accept')}
                            disabled={isLoading}
                            className="btn-primary px-4 py-2 flex items-center justify-center"
                          >
                            <FiCheck className="w-4 h-4 mr-2" />
                            <span>Accepter</span>
                          </button>

                          <button
                            onClick={() => handleModerate(selectedTicket._id, 'refuse')}
                            disabled={isLoading}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center justify-center"
                          >
                            <FiX className="w-4 h-4 mr-2" />
                            <span>Refuser</span>
                          </button>
                        </div>

                        {/* Secondary actions (slightly offset) */}
                        <div className="ml-3 flex items-center space-x-2">
                          <button
                            onClick={() => handleStatusChange(selectedTicket._id, 'archived')}
                            disabled={isLoading}
                            className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg"
                          >
                            Archiver
                          </button>
                          <button
                            onClick={() => handleStatusChange(selectedTicket._id, 'closed')}
                            disabled={isLoading}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg"
                          >
                            Fermer
                          </button>
                        </div>
                      </>
                    )}

                    {selectedTicket.status === 'pending' && (
                      // nothing to show when ticket is pending
                      <></>
                    )}

                    {selectedTicket.status === 'archived' && (
                      <>
                        <button
                          onClick={() => handleStatusChange(selectedTicket._id, 'in_progress')}
                          disabled={isLoading}
                          className="btn-primary px-4 py-2"
                        >
                          Réouvrir
                        </button>
                        <button
                          onClick={() => handleStatusChange(selectedTicket._id, 'closed')}
                          disabled={isLoading}
                          className="ml-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                        >
                          Fermer
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Messages */}
                <div ref={messagesRef} className="flex-1 overflow-y-auto p-6 pb-28 space-y-4">
                {selectedTicket.messages?.map((msg: any, index: number) => {
                  const sender = msg.userId && typeof msg.userId === 'object' ? msg.userId : null
                  const senderName = sender?.name || 'Système'
                  const senderImg = sender?.image || ''
                  const senderRole = sender?.role || 'user'
                  const isSenderAdmin = ['admin', 'owner'].includes(senderRole)
                  const viewerIsAdmin = ['admin', 'owner'].includes(session.user?.role || '')
                  const leftSide = viewerIsAdmin ? isSenderAdmin : !isSenderAdmin

                  return (
                    <div key={index} className={`flex ${leftSide ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-md flex flex-col ${leftSide ? 'items-start' : 'items-end'}`}>
                        <div className={`flex items-center ${leftSide ? 'flex-row' : 'flex-row-reverse'}`}>
                          {senderImg ? (
                            <img src={senderImg} alt={senderName} className="w-8 h-8 rounded-full" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs text-gray-300">{(senderName || 'S')[0]}</div>
                          )}
                          <span className={`text-sm text-gray-300 ml-2 mr-2 ${leftSide ? '' : ''}`}>{senderName}</span>
                        </div>

                        <div className={`mt-2 rounded-lg p-4 ${leftSide ? 'bg-[#FF6B35] text-white' : 'bg-dark-lighter text-gray-300'}`}>
                          <div className="text-sm whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: msg.content }} />
                          <p className="text-xs opacity-70 mt-2">{formatDateTime(msg.createdAt)}</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Message Input (staff can write in pending to move it to in_progress) */}
              {(selectedTicket.status === 'in_progress' || selectedTicket.status === 'pending') && (
                <div className="sticky bottom-0 z-10 border-t border-dark-lighter bg-dark-light p-6">
                  <div className="flex space-x-4">
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tapez votre message..."
                      rows={3}
                      className="input-field flex-1 resize-none"
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!message.trim() || isLoading}
                      className="btn-primary px-6 self-end"
                    >
                      Envoyer
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <FiMessageSquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">Sélectionnez un ticket</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

