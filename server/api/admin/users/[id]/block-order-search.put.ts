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
    const { isBlockedOrderSearch } = body

    if (typeof isBlockedOrderSearch !== 'boolean') {
      throw createError({
        statusCode: 400,
        message: 'isBlockedOrderSearch phải là boolean'
      })
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { isBlockedOrderSearch },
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
      message: isBlockedOrderSearch
        ? 'Đã chặn tìm kiếm đơn hàng và random'
        : 'Đã bỏ chặn tìm kiếm đơn hàng và random',
      data: {
        id: (user._id as any).toString(),
        username: user.username,
        isBlockedOrderSearch: (user as any).isBlockedOrderSearch
      }
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    console.error('Update user block order search error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi cập nhật trạng thái chặn'
    })
  }
})
