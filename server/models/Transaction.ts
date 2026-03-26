import mongoose, { Schema, Document } from 'mongoose'

export interface ITransaction extends Document {
  userId: mongoose.Types.ObjectId
  type: 'deposit' | 'withdraw' // Nạp tiền hoặc Rút tiền
  amount: number // Số tiền
  method: 'bank' | 'usdt' // Phương thức: ngân hàng hoặc USDT
  status: 'pending' | 'approved' | 'rejected' | 'cancelled' // Trạng thái giao dịch
  transactionInfo: {
    // Thông tin ngân hàng nếu rút qua ngân hàng
    bankName?: string
    accountNumber?: string
    accountHolder?: string
    branch?: string
    // Hoặc thông tin USDT nếu rút qua USDT
    usdtAddress?: string
    usdtNetwork?: string
  }
  note?: string // Ghi chú (có thể từ admin)
  processedBy?: mongoose.Types.ObjectId // ID admin xử lý
  processedAt?: Date // Thời gian xử lý
  createdAt: Date
  updatedAt: Date
}

const TransactionSchema = new Schema<ITransaction>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    type: {
      type: String,
      enum: ['deposit', 'withdraw'],
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    method: {
      type: String,
      enum: ['bank', 'usdt'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
      index: true
    },
    transactionInfo: {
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
      },
      usdtAddress: {
        type: String,
        trim: true
      },
      usdtNetwork: {
        type: String,
        enum: ['TRC20', 'ERC20', 'BEP20']
      }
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
TransactionSchema.index({ userId: 1, createdAt: -1 })
TransactionSchema.index({ status: 1, createdAt: -1 })
TransactionSchema.index({ type: 1, status: 1 })

export default mongoose.model<ITransaction>('Transaction', TransactionSchema)

