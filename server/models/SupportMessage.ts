import mongoose, { Schema, Document } from 'mongoose'

export interface ISupportMessage extends Document {
  userId: mongoose.Types.ObjectId   // Người dùng (khách) trong cuộc hội thoại
  senderId: mongoose.Types.ObjectId
  senderRole: 'user' | 'admin'
  content?: string
  imageUrl?: string
  isDeleted: boolean
  deletedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const SupportMessageSchema = new Schema<ISupportMessage>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    senderRole: {
      type: String,
      enum: ['user', 'admin'],
      required: true
    },
    content: {
      type: String,
      default: null,
      trim: true
    },
    imageUrl: {
      type: String,
      default: null,
      trim: true
    },
    isDeleted: {
      type: Boolean,
      default: false
    },
    deletedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
)

SupportMessageSchema.index({ userId: 1, createdAt: 1 })

export default mongoose.model<ISupportMessage>('SupportMessage', SupportMessageSchema)
