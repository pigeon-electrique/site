import mongoose, { Schema, Model } from 'mongoose'
import { Ticket as TicketType, TicketStatus } from '@/types'

export interface TicketDocument extends Omit<TicketType, '_id'>, mongoose.Document {
  _id: mongoose.Types.ObjectId
}

const TicketMessageSchema = new Schema(
  {
    userId: {
      type: (Schema.Types.ObjectId as any),
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
)

const TicketSchema = new Schema<TicketDocument>(
  {
    userId: {
      type: (Schema.Types.ObjectId as any),
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'archived', 'closed'],
      default: 'pending',
    },
    messages: {
      type: [TicketMessageSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
)

const Ticket: Model<TicketDocument> =
  mongoose.models.Ticket || mongoose.model<TicketDocument>('Ticket', TicketSchema)

export default Ticket

