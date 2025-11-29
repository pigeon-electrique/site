import mongoose, { Schema, Model } from 'mongoose'
import { Application as ApplicationType } from '@/types'

export interface ApplicationDocument extends Omit<ApplicationType, '_id'>, mongoose.Document {
  _id: mongoose.Types.ObjectId
}

const ApplicationSchema = new Schema<ApplicationDocument>(
  {
    userId: {
      type: (Schema.Types.ObjectId as any),
      ref: 'User',
      required: true,
    },
    answers: [
      {
        question: {
          type: String,
          required: true,
        },
        answer: {
          type: String,
          required: true,
        },
      },
    ],
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
)

const Application: Model<ApplicationDocument> =
  mongoose.models.Application ||
  mongoose.model<ApplicationDocument>('Application', ApplicationSchema)

export default Application

