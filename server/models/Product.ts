import mongoose, { Schema, Document } from 'mongoose'

export interface IProduct extends Document {
  name: string // Tên sản phẩm
  price: number // Giá sản phẩm
  levelId: mongoose.Types.ObjectId // ID của cấp độ VIP
  image: string // URL ảnh sản phẩm
  createdAt: Date
  updatedAt: Date
}

const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'Tên sản phẩm là bắt buộc'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Giá sản phẩm là bắt buộc'],
      min: [0, 'Giá sản phẩm không được âm']
    },
    levelId: {
      type: Schema.Types.ObjectId,
      ref: 'VipLevel',
      required: [true, 'ID cấp độ VIP là bắt buộc'],
      index: true
    },
    image: {
      type: String,
      required: [true, 'Ảnh sản phẩm là bắt buộc'],
      trim: true
    }
  },
  {
    timestamps: true
  }
)

// Tạo index cho levelId để tìm kiếm nhanh
ProductSchema.index({ levelId: 1 })

export default mongoose.model<IProduct>('Product', ProductSchema)

