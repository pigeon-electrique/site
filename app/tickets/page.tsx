'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useRef } from 'react'
import Sidebar from '@/components/Sidebar'
import { FiMessageSquare, FiSend, FiClock, FiCheckCircle, FiArchive, FiXCircle } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { formatDateTime } from '@/lib/utils'
import { TicketStatus } from '@/types'

export default function TicketsPage() {
  const messagesRef = useRef<HTMLDivElement | null>(null)
  const { data: session } = useSession()
  const router = useRouter()
  const [tickets, setTickets] = useState<any[]>([])
  const [selectedTicket, setSelectedTicket] = useState<any>(null)
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSending, setIsSending] = useState(false)

  useEffect(() => {
    // Attendre que la session soit chargée avant de rediriger
    if (session === null) {
      // Session chargée mais utilisateur non connecté
      router.push('/login')
      return
    }

    if (session) {
      fetchTickets()
    }
  }, [session, router])

  // Disable body scroll to avoid tiny page scrollbar on this page
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const fetchTickets = async () => {
    try {
      const response = await fetch('/api/tickets')
      const data = await response.json()

      if (response.ok) {
        setTickets(data.tickets || [])
        if (data.tickets && data.tickets.length > 0 && !selectedTicket) {
          setSelectedTicket(data.tickets[0])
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

  const handleSendMessage = async () => {
    if (!message.trim() || !selectedTicket) return

    if (selectedTicket.status !== 'in_progress') {
      toast.error('Ce ticket n\'est pas ouvert pour les messages')
      return
    }

    setIsSending(true)
    try {
      const response = await fetch(`/api/tickets/${selectedTicket._id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: message }),
      })

      const data = await response.json()

      if (response.ok) {
        setMessage('')
        toast.success('Message envoyé')
        await fetchTickets()
        // Mettre à jour le ticket sélectionné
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
        toast.error(data.error || 'Erreur lors de l\'envoi')
      }
    } catch (error) {
      toast.error('Erreur lors de l\'envoi')
    } finally {
      setIsSending(false)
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
      default:
        return null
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

  // Afficher un loader pendant le chargement de la session
  if (session === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-gray-300">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex">
        {/* Tickets List */}
        <div className="w-80 border-r border-dark-lighter bg-dark-light p-4 overflow-y-auto h-full">
          <h2 className="text-xl font-semibold text-white mb-4">Mes Tickets</h2>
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
                    {getStatusLabel(ticket.status)}
                  </p>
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
                      <span className="text-gray-400 text-sm">
                        {getStatusLabel(selectedTicket.status)}
                      </span>
                      <span className="text-gray-500 text-sm">
                        Créé le {formatDateTime(selectedTicket.createdAt)}
                      </span>
                    </div>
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

              {/* Message Input: fixed to bottom of ticket pane */}
              {selectedTicket.status === 'in_progress' && (
                <div className="sticky bottom-0 z-10 border-t border-dark-lighter bg-dark-light p-6">
                  <div className="flex space-x-4">
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tapez votre message..."
                      rows={3}
                      className="input-field flex-1 resize-none"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && e.ctrlKey) {
                          handleSendMessage()
                        }
                      }}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!message.trim() || isSending}
                      className="btn-primary px-6 self-end"
                    >
                      <FiSend className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-gray-500 text-xs mt-2">
                    Appuyez sur Ctrl+Entrée pour envoyer
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <FiMessageSquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">Sélectionnez un ticket pour voir les messages</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

