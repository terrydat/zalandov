import { Event } from '../../../models'
import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'

export default defineEventHandler(async (event) => {
  // Chỉ chấp nhận DELETE request
  if (getMethod(event) !== 'DELETE') {
    throw createError({
      statusCode: 405,
      message: 'Method not allowed'
    })
  }

  try {
    // Kiểm tra quyền admin
    await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy ID từ route params
    const id = getRouterParam(event, 'id')
    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'ID sự kiện là bắt buộc'
      })
    }

    // Tìm và xóa sự kiện
    const deletedEvent = await Event.findByIdAndDelete(id)
    if (!deletedEvent) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy sự kiện'
      })
    }

    return {
      success: true,
      message: 'Xóa sự kiện thành công'
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Delete event error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi xóa sự kiện'
    })
  }
})

