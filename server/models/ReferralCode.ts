import mongoose, { Schema, Document } from 'mongoose'

export interface IReferralCode extends Document {
  code: string // Mã giới thiệu
  isActive: boolean // Trạng thái kích hoạt
  usageLimit?: number // Giới hạn số lần sử dụng (undefined = không giới hạn)
  usedCount: number // Số lần đã sử dụng
  createdBy?: string // ID admin tạo mã
  description?: string // Mô tả về mã giới thiệu
  createdAt: Date
  updatedAt: Date
}

const ReferralCodeSchema = new Schema<IReferralCode>(
  {
    code: {
      type: String,
      required: [true, 'Mã giới thiệu là bắt buộc'],
      unique: true,
      trim: true,
      uppercase: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    usageLimit: {
      type: Number,
      default: null,
      min: 1
    },
    usedCount: {
      type: Number,
      default: 0,
      min: 0
    },
    createdBy: {
      type: String,
      default: null
    },
    description: {
      type: String,
      default: '',
      trim: true
    }
  },
  {
    timestamps: true
  }
)

// Tạo index cho code để tăng tốc độ tìm kiếm
ReferralCodeSchema.index({ code: 1 })
ReferralCodeSchema.index({ isActive: 1 })

export default mongoose.model<IReferralCode>('ReferralCode', ReferralCodeSchema)

