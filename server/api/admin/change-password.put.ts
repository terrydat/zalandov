import { User } from '../../models'
import { connectMongoDB } from '../../utils/mongodb'
import { requireAdmin } from '../../utils/middleware'
import { comparePassword } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  try {
    // Kiểm tra quyền admin và lấy thông tin user hiện tại
    const currentUser = await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy thông tin từ body
    const body = await readBody(event)
    const { currentPassword, newPassword } = body

    // Validation
    if (!currentPassword || !newPassword) {
      throw createError({
        statusCode: 400,
        message: 'Vui lòng nhập mật khẩu hiện tại và mật khẩu mới'
      })
    }

    if (newPassword.length < 6) {
      throw createError({
        statusCode: 400,
        message: 'Mật khẩu mới phải có ít nhất 6 ký tự'
      })
    }

    // Tìm user trong database
    const user = await User.findById(currentUser.userId)
    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy người dùng'
      })
    }

    // Kiểm tra mật khẩu hiện tại
    const isPasswordValid = await comparePassword(currentPassword, user.password)
    if (!isPasswordValid) {
      throw createError({
        statusCode: 400,
        message: 'Mật khẩu hiện tại không đúng'
      })
    }

    // Kiểm tra mật khẩu mới không được giống mật khẩu cũ (so sánh plain text)
    if (newPassword === currentPassword) {
      throw createError({
        statusCode: 400,
        message: 'Mật khẩu mới không được giống mật khẩu hiện tại'
      })
    }

    // Lưu mật khẩu mới plaintext
    user.password = newPassword
    await user.save()

    return {
      success: true,
      message: 'Đổi mật khẩu thành công'
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Change password error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi đổi mật khẩu'
    })
  }
})

