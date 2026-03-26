import mongoose from 'mongoose'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config()

// User Schema (copy từ server/models/User.ts)
interface IUser {
  username: string
  password: string
  referralCode: string
  referredBy?: string
  role: 'admin' | 'user'
  balance: number
  level: number
  createdAt?: Date
  updatedAt?: Date
}

const UserSchema = new mongoose.Schema<IUser>(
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
      required: [true, 'Mã giới thiệu là bắt buộc'],
      trim: true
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
    balance: {
      type: Number,
      default: 0,
      min: 0
    },
    level: {
      type: Number,
      default: 1,
      min: 1
    }
  },
  {
    timestamps: true
  }
)

// Tạo index cho username
UserSchema.index({ username: 1 })
UserSchema.index({ referralCode: 1 })

const User = mongoose.model<IUser>('User', UserSchema)

async function createAdmin() {
  try {
    // Lấy thông tin từ command line arguments
    const args = process.argv.slice(2)
    let username = ''
    let password = ''

    // Parse arguments
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '--username' || args[i] === '-u') {
        if (i + 1 < args.length && !args[i + 1].startsWith('-')) {
          username = args[i + 1]
          i++
        }
      } else if (args[i] === '--password' || args[i] === '-p') {
        if (i + 1 < args.length && !args[i + 1].startsWith('-')) {
          password = args[i + 1]
          i++
        }
      } else if (args[i] === '--help' || args[i] === '-h') {
        console.log(`
Cách sử dụng:
  npm run create-admin [options]

Options:
  --username, -u <họ tên>   Họ tên đầy đủ của admin (mặc định: Admin)
  --password, -p <password> Mật khẩu của admin (mặc định: admin123456)
  --help, -h                Hiển thị trợ giúp

Ví dụ:
  npm run create-admin -- --username "Nguyễn Văn A" --password MySecurePassword
  npm run create-admin -- -u Admin -p MySecurePassword

Lưu ý: Sử dụng -- để truyền arguments cho script
        `)
        process.exit(0)
      }
    }

    // Sử dụng giá trị mặc định nếu không có
    username = (username || process.env.ADMIN_USERNAME || 'Admin').trim()
    password = password || process.env.ADMIN_PASSWORD || 'admin123456'

    // Validation
    if (!username || !password) {
      throw new Error('Họ tên và mật khẩu là bắt buộc')
    }

    if (password.length < 6) {
      throw new Error('Mật khẩu phải có ít nhất 6 ký tự')
    }

    // Kết nối MongoDB
    const mongoUri = process.env.MONGODB_URI
    if (!mongoUri) {
      throw new Error('MONGODB_URI không được định nghĩa trong biến môi trường (.env)')
    }

    console.log('🔄 Đang kết nối MongoDB...')
    await mongoose.connect(mongoUri)
    console.log('✅ Đã kết nối MongoDB\n')

    // Kiểm tra xem đã có admin với username này chưa (không phân biệt hoa thường)
    const existingUser = await User.findOne({ username: new RegExp(`^${username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') })

    if (existingUser) {
      if (existingUser.role === 'admin') {
        console.log('⚠️  Họ tên này đã là admin:', existingUser.username)
        console.log('   Bạn có thể sử dụng tài khoản này hoặc tạo họ tên khác.\n')
        await mongoose.disconnect()
        process.exit(0)
      } else {
        // Nâng cấp user thành admin
        console.log('🔄 Đang nâng cấp tài khoản thành admin...')
        existingUser.role = 'admin'
        existingUser.password = password
        await existingUser.save()

        console.log('\n✅ Đã nâng cấp tài khoản thành admin!')
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        console.log('Họ tên:', existingUser.username)
        console.log('Password:', password)
        console.log('Mã giới thiệu:', existingUser.referralCode)
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
        await mongoose.disconnect()
        process.exit(0)
      }
    }

    // Lưu mật khẩu plaintext
    console.log('🔄 Đang tạo tài khoản admin...')

    // Tạo mã giới thiệu cho admin (đơn giản hóa cho script, không cần kiểm tra unique vì ít khi chạy)
    const referralCode = 'ADMIN' + Math.random().toString(36).substring(2, 8).toUpperCase()
    
    // Kiểm tra mã đã tồn tại chưa (đơn giản)
    let finalCode = referralCode
    let codeExists = await User.findOne({ referralCode: finalCode })
    let attempts = 0
    while (codeExists && attempts < 10) {
      finalCode = 'ADMIN' + Math.random().toString(36).substring(2, 8).toUpperCase()
      codeExists = await User.findOne({ referralCode: finalCode })
      attempts++
    }

    // Tạo user admin
    const admin = new User({
      username,
      password,
      referralCode: finalCode,
      role: 'admin',
      level: 1,
      balance: 0
    })

    await admin.save()
    
    console.log('\n✅ Tạo tài khoản admin thành công!')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('Họ tên:', admin.username)
    console.log('Password:', password)
    console.log('Mã giới thiệu:', admin.referralCode)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('\n⚠️  Lưu ý: Vui lòng đổi mật khẩu sau khi đăng nhập!')
    console.log('   Đăng nhập tại: http://localhost:3000/admin/login\n')
    
    await mongoose.disconnect()
    process.exit(0)
  } catch (error: any) {
    console.error('\n❌ Lỗi khi tạo admin:', error.message)
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect()
    }
    process.exit(1)
  }
}

// Chạy script
createAdmin()

