import mongoose, { Schema, Model } from 'mongoose'
import { Music as MusicType } from '@/types'

export interface MusicDocument extends Omit<MusicType, '_id'>, mongoose.Document {
  _id: mongoose.Types.ObjectId
}

const MusicSchema = new Schema<MusicDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    artist: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
    },
    contributor: {
      type: String,
      required: true,
    },
    contributorId: {
      type: (Schema.Types.ObjectId as any),
      ref: 'User',
      required: true,
    },
    duration: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

const Music: Model<MusicDocument> =
  mongoose.models.Music || mongoose.model<MusicDocument>('Music', MusicSchema)

export default Music

