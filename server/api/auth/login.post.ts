import { User } from '../../models'
import { comparePassword, generateToken } from '../../utils/auth'
import { connectMongoDB } from '../../utils/mongodb'

export default defineEventHandler(async (event) => {
  // Chỉ chấp nhận POST request
  if (getMethod(event) !== 'POST') {
    throw createError({
      statusCode: 405,
      message: 'Method not allowed'
    })
  }

  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy dữ liệu từ body
    const body = await readBody(event)
    const { username, password } = body

    // Validation
    if (!username || !password) {
      throw createError({
        statusCode: 400,
        message: 'Vui lòng nhập họ tên và mật khẩu'
      })
    }

    // Tìm user theo username (chuẩn hóa: trim, so sánh không phân biệt hoa thường)
    const usernameNorm = (username as string).trim()
    const user = await User.findOne({ username: new RegExp(`^${usernameNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') })
    if (!user) {
      throw createError({
        statusCode: 401,
        message: 'Họ tên hoặc mật khẩu không đúng'
      })
    }

    // Kiểm tra mật khẩu
    const isPasswordValid = await comparePassword(password, user.password)
    if (!isPasswordValid) {
      throw createError({
        statusCode: 401,
        message: 'Họ tên hoặc mật khẩu không đúng'
      })
    }

    // Kiểm tra tài khoản có bị khóa không
    if (user.isLocked) {
      throw createError({
        statusCode: 403,
        message: 'Tài khoản đã bị khóa, không thể đăng nhập'
      })
    }

    // Tạo JWT token
    const token = generateToken({
      userId: user._id.toString(),
      username: user.username,
      role: user.role
    })

    // Trả về thông tin user và token
    return {
      success: true,
      message: 'Đăng nhập thành công',
      token,
      user: {
        id: user._id.toString(),
        username: user.username,
        referralCode: user.referralCode,
        role: user.role,
        createdAt: user.createdAt
      }
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Lỗi khác
    console.error('Login error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi đăng nhập'
    })
  }
})

