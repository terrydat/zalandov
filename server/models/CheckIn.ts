import mongoose, { Schema, Document } from 'mongoose'

export interface ICheckIn extends Document {
  userId: mongoose.Types.ObjectId // ID của người dùng
  cycle: number // Chu kỳ điểm danh (sau 7 ngày thì tăng lên, reset từ ngày 1)
  day: number // Ngày điểm danh (1-7) trong chu kỳ
  checkInDate: Date // Ngày thực tế điểm danh
  streak: number // Chuỗi ngày điểm danh liên tục hiện tại
  createdAt: Date
  updatedAt: Date
}

const CheckInSchema = new Schema<ICheckIn>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'UserId là bắt buộc'],
      index: true
    },
    cycle: {
      type: Number,
      required: true,
      default: 1
    },
    day: {
      type: Number,
      required: [true, 'Ngày điểm danh là bắt buộc'],
      min: [1, 'Ngày điểm danh phải từ 1 đến 7'],
      max: [7, 'Ngày điểm danh phải từ 1 đến 7']
    },
    checkInDate: {
      type: Date,
      required: [true, 'Ngày điểm danh là bắt buộc'],
      default: Date.now
    },
    streak: {
      type: Number,
      required: true,
      min: 1,
      max: 7
    }
  },
  {
    timestamps: true
  }
)

// Tạo index phức hợp: mỗi user mỗi cycle mỗi day chỉ có 1 bản ghi (cho phép nhiều cycle)
CheckInSchema.index({ userId: 1, cycle: 1, day: 1 }, { unique: true })

// Index để tìm kiếm theo userId và sắp xếp theo cycle, day
CheckInSchema.index({ userId: 1, cycle: 1, day: 1 })

export default mongoose.model<ICheckIn>('CheckIn', CheckInSchema)

