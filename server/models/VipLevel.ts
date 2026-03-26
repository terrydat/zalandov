import mongoose, { Schema, Document } from 'mongoose'

export interface IVipLevel extends Document {
  name: string // Tên cấp độ VIP
  minAmount: number // Số tiền tối thiểu
  commission: number // Hoa hồng (% giá đơn), ví dụ 0.3 = 0.3%, 10 = 10%
  maxOrdersPerDay: number // Đơn hàng tối đa trong ngày
  shieldClass: string // Class CSS cho shield (bronze, silver, gold, diamond)
  shieldText: string // Text hiển thị trên shield
  emoji: string // Emoji cho shield
  order: number // Thứ tự hiển thị
  createdAt: Date
  updatedAt: Date
}

const VipLevelSchema = new Schema<IVipLevel>(
  {
    name: {
      type: String,
      required: [true, 'Tên cấp độ VIP là bắt buộc'],
      trim: true
    },
    minAmount: {
      type: Number,
      required: [true, 'Số tiền tối thiểu là bắt buộc'],
      min: [0, 'Số tiền tối thiểu không được âm']
    },
    commission: {
      type: Number,
      required: [true, 'Hoa hồng (%) là bắt buộc'],
      min: [0, 'Hoa hồng không được âm'],
      max: [100, 'Hoa hồng không được quá 100%']
    },
    maxOrdersPerDay: {
      type: Number,
      required: [true, 'Đơn hàng tối đa trong ngày là bắt buộc'],
      min: [1, 'Đơn hàng tối đa trong ngày phải lớn hơn 0']
    },
    shieldClass: {
      type: String,
      required: [true, 'Shield class là bắt buộc'],
      trim: true
    },
    shieldText: {
      type: String,
      required: [true, 'Shield text là bắt buộc'],
      trim: true
    },
    emoji: {
      type: String,
      default: '🛡️'
    },
    order: {
      type: Number,
      default: 0,
      required: true
    }
  },
  {
    timestamps: true
  }
)

// Tạo index cho order để sắp xếp
VipLevelSchema.index({ order: 1 })

export default mongoose.model<IVipLevel>('VipLevel', VipLevelSchema)

