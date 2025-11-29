import mongoose, { Schema, Model } from 'mongoose'
import { User as UserType, Role } from '@/types'

export interface UserDocument extends Omit<UserType, '_id'>, mongoose.Document {
  _id: mongoose.Types.ObjectId
}

const UserSchema = new Schema<UserDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: false,
    },
    image: {
      type: String,
      required: false,
    },
    role: {
      type: String,
      enum: ['visitor', 'user', 'member', 'admin', 'owner'],
      default: 'user',
    },
    ipAddress: {
      type: String,
      required: false,
    },
    lastLogin: {
      type: Date,
      required: false,
    },
  },
  {
    timestamps: true,
  }
)

const User: Model<UserDocument> =
  mongoose.models.User || mongoose.model<UserDocument>('User', UserSchema)

export default User

