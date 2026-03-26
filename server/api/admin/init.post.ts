import { User } from '../../models'
import { generateReferralCode } from '../../utils/auth'
import { connectMongoDB } from '../../utils/mongodb'

export default defineEventHandler(async (event) => {
  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy thông tin từ body hoặc sử dụng giá trị mặc định
    const body = await readBody(event).catch(() => ({}))
    const username = (body.username || 'Admin').trim()
    const password = body.password || 'admin123456'

    // Validation
    if (!username || !password) {
      throw createError({
        statusCode: 400,
        message: 'Họ tên và mật khẩu là bắt buộc'
      })
    }

    if (password.length < 6) {
      throw createError({
        statusCode: 400,
        message: 'Mật khẩu phải có ít nhất 6 ký tự'
      })
    }

    // Kiểm tra xem đã có admin với username này chưa (không phân biệt hoa thường)
    const existingUser = await User.findOne({ username: new RegExp(`^${username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') })

    if (existingUser) {
      // Nếu user đã tồn tại, cập nhật thành admin
      if (existingUser.role === 'admin') {
        return {
          success: false,
          message: 'Họ tên này đã là admin',
          data: {
            username: existingUser.username
          }
        }
      } else {
        // Nâng cấp user thành admin
        existingUser.role = 'admin'
        existingUser.password = password
        await existingUser.save()

        return {
          success: true,
          message: 'Đã nâng cấp tài khoản thành admin',
          data: {
            username: existingUser.username,
            referralCode: existingUser.referralCode
          }
        }
      }
    }

    // Lưu mật khẩu plaintext
    // Tạo mã giới thiệu cho admin
    const referralCode = await generateReferralCode()

    // Tạo user admin
    const admin = new User({
      username,
      password,
      referralCode,
      role: 'admin',
      level: 1 // Cấp độ mặc định là 1
    })

    await admin.save()

    return {
      success: true,
      message: 'Tạo tài khoản admin thành công',
      data: {
        username: admin.username,
        referralCode: admin.referralCode,
        password: password // Chỉ trả về trong lần đầu tạo
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Init admin error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi tạo tài khoản admin'
    })
  }
})

