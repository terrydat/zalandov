import { User } from '../../../../models'
import { connectMongoDB } from '../../../../utils/mongodb'
import { requireAdmin } from '../../../../utils/middleware'

export default defineEventHandler(async (event) => {
  try {
    // Kiểm tra quyền admin
    await requireAdmin(event)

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

    // Lấy role từ body
    const body = await readBody(event)
    const { role } = body

    if (!role || !['admin', 'user'].includes(role)) {
      throw createError({
        statusCode: 400,
        message: 'Role không hợp lệ'
      })
    }

    // Tìm và cập nhật user
    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    ).select('-password')

    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy người dùng'
      })
    }

    return {
      success: true,
      message: 'Cập nhật quyền thành công',
      data: {
        id: (user._id as any).toString(),
        username: user.username,
        role: user.role
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Update user role error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi cập nhật quyền'
    })
  }
})

