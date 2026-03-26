import mongoose, { Schema, Document } from 'mongoose'

export interface IEvent extends Document {
  title: string // Tiêu đề sự kiện
  image: string // URL ảnh sự kiện
  createdAt: Date
  updatedAt: Date
}

const EventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: [true, 'Tiêu đề sự kiện là bắt buộc'],
      trim: true
    },
    image: {
      type: String,
      required: [true, 'Ảnh sự kiện là bắt buộc'],
      trim: true
    }
  },
  {
    timestamps: true
  }
)

// Tạo index để tối ưu truy vấn
EventSchema.index({ createdAt: -1 })

export default mongoose.model<IEvent>('Event', EventSchema)

