export type Role = 'visitor' | 'user' | 'member' | 'admin' | 'owner'

export type TicketStatus = 'pending' | 'in_progress' | 'archived' | 'closed'

export interface User {
  _id: string
  name: string
  email: string
  password?: string
  image?: string
  role: Role
  createdAt: Date
  updatedAt: Date
  ipAddress?: string
  lastLogin?: Date
}

export interface Ticket {
  _id: string
  userId: string
  user?: User
  status: TicketStatus
  messages: TicketMessage[]
  createdAt: Date
  updatedAt: Date
}

export interface TicketMessage {
  _id: string
  userId: string
  user?: User
  content: string
  createdAt: Date
}

export interface Music {
  _id: string
  title: string
  artist: string
  url: string
  contributor: string
  contributorId: string
  duration: number
  createdAt: Date
}

export interface Application {
  _id: string
  userId: string
  user?: User
  answers: { question: string; answer: string }[]
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: Date
  updatedAt: Date
}

