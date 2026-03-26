import { User } from '../../../../models'
import { connectMongoDB } from '../../../../utils/mongodb'
import { requireAdmin } from '../../../../utils/middleware'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    await connectMongoDB()

    const userId = getRouterParam(event, 'id')
    if (!userId) {
      throw createError({
        statusCode: 400,
        message: 'Thiếu ID người dùng'
      })
    }

    const body = await readBody(event)
    const { isLocked } = body

    if (typeof isLocked !== 'boolean') {
      throw createError({
        statusCode: 400,
        message: 'isLocked phải là boolean'
      })
    }

    const user = await User.findById(userId)
    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy người dùng'
      })
    }

    if (user.role === 'admin') {
      throw createError({
        statusCode: 400,
        message: 'Không thể khóa tài khoản admin'
      })
    }

    user.isLocked = isLocked
    await user.save()

    return {
      success: true,
      message: isLocked ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản',
      data: {
        id: user._id.toString(),
        username: user.username,
        isLocked: user.isLocked
      }
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    console.error('Update user lock error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi cập nhật trạng thái khóa'
    })
  }
})
