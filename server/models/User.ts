import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IUser extends Document {
  username: string // Họ tên đầy đủ, ví dụ: Nguyễn Văn A
  password: string
  referralCode: string
  referredBy?: string // Mã giới thiệu của người đã giới thiệu
  role: 'admin' | 'user' // Quyền người dùng
  isLocked?: boolean // Khóa tài khoản — không thể đăng nhập
  isBlockedOrderSearch?: boolean // Chặn tìm kiếm đơn hàng và không thể random
  balance: number // Số dư người dùng
  level?: Types.ObjectId // ID cấp độ VIP (ref quản lý cấp độ)
  avatar?: string // URL avatar người dùng
  bankAccount?: {
    bankName: string
    accountNumber: string
    accountHolder: string
    branch?: string
  }
  usdtWallet?: {
    address: string
    network: string // TRC20, ERC20, BEP20
  }
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, 'Họ tên đầy đủ là bắt buộc'],
      unique: true,
      trim: true,
      minlength: [2, 'Họ tên phải có ít nhất 2 ký tự']
    },
    password: {
      type: String,
      required: [true, 'Mật khẩu là bắt buộc'],
      minlength: [6, 'Mật khẩu phải có ít nhất 6 ký tự']
    },
    referralCode: {
      type: String,
      default: null,
      trim: true,
      unique: true,
      sparse: true // Cho phép null nhưng nếu có thì phải unique
    },
    referredBy: {
      type: String,
      default: null,
      trim: true
    },
    role: {
      type: String,
      enum: ['admin', 'user'],
      default: 'user'
    },
    isLocked: {
      type: Boolean,
      default: false
    },
    isBlockedOrderSearch: {
      type: Boolean,
      default: false
    },
    balance: {
      type: Number,
      default: 0,
      min: 0
    },
    level: {
      type: Schema.Types.ObjectId,
      ref: 'VipLevel',
      default: null
    },
    avatar: {
      type: String,
      default: null,
      trim: true
    },
    bankAccount: {
      type: {
        bankName: {
          type: String,
          trim: true
        },
        accountNumber: {
          type: String,
          trim: true
        },
        accountHolder: {
          type: String,
          trim: true
        },
        branch: {
          type: String,
          trim: true
        }
      },
      default: null
    },
    usdtWallet: {
      type: {
        address: {
          type: String,
          trim: true
        },
        network: {
          type: String,
          enum: ['TRC20', 'ERC20', 'BEP20'],
          default: 'TRC20'
        }
      },
      default: null
    }
  },
  {
    timestamps: true
  }
)

// Tạo index cho username để tăng tốc độ tìm kiếm
UserSchema.index({ username: 1 })
UserSchema.index({ referralCode: 1 })

export default mongoose.model<IUser>('User', UserSchema)

