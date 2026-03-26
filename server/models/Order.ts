import mongoose, { Schema, Document } from 'mongoose'

export interface IOrder extends Document {
  userId: mongoose.Types.ObjectId
  productId: mongoose.Types.ObjectId
  productName: string
  productPrice: number
  commission: number // Hoa hồng từ level
  status: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'waiting_deposit'
  note?: string
  processedBy?: mongoose.Types.ObjectId
  processedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const OrderSchema = new Schema<IOrder>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true
    },
    productName: {
      type: String,
      required: true,
      trim: true
    },
    productPrice: {
      type: Number,
      required: true,
      min: 0
    },
    commission: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled', 'waiting_deposit'],
      default: 'pending',
      index: true
    },
    note: {
      type: String,
      trim: true
    },
    processedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    processedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
)

// Tạo indexes để tối ưu truy vấn
OrderSchema.index({ userId: 1, createdAt: -1 })
OrderSchema.index({ status: 1, createdAt: -1 })

export default mongoose.model<IOrder>('Order', OrderSchema)

