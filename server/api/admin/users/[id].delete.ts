import { User } from '../../../models'
import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'

export default defineEventHandler(async (event) => {
  try {
    // Kiểm tra quyền admin
    const admin = await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy user ID từ params
    const userId = getRouterParam(event, 'id')
    if (!userId) {
      throw createError({
        statusCode: 400,
        message: 'Thiếu ID người dùng'
      })
    }

    // Không cho phép xóa chính mình
    if (userId === admin.userId) {
      throw createError({
        statusCode: 400,
        message: 'Không thể xóa chính tài khoản của bạn'
      })
    }

    // Tìm và xóa user
    const user = await User.findByIdAndDelete(userId)

    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy người dùng'
      })
    }

    return {
      success: true,
      message: 'Xóa người dùng thành công'
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Delete user error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi xóa người dùng'
    })
  }
})

