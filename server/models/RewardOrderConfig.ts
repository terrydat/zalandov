import mongoose, { Schema, Document } from 'mongoose'

export interface IRewardOrderConfig extends Document {
  userId: mongoose.Types.ObjectId
  orderNumberInDay: number  // Đơn thứ mấy trong ngày (vd: 21) - khi user hoàn thành 20 đơn, lần random tiếp theo sẽ là đơn thưởng này
  productId: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const RewardOrderConfigSchema = new Schema<IRewardOrderConfig>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    orderNumberInDay: {
      type: Number,
      required: true,
      min: 1
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true
    }
  },
  {
    timestamps: true
  }
)

RewardOrderConfigSchema.index({ userId: 1, orderNumberInDay: 1 }, { unique: true })

export default mongoose.model<IRewardOrderConfig>('RewardOrderConfig', RewardOrderConfigSchema)
