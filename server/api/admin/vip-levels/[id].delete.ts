import { VipLevel } from '../../../models'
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
        message: 'ID cấp độ VIP là bắt buộc'
      })
    }

    // Tìm và xóa VIP level
    const vipLevel = await VipLevel.findByIdAndDelete(id)
    if (!vipLevel) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy cấp độ VIP'
      })
    }

    return {
      success: true,
      message: 'Xóa cấp độ VIP thành công'
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Delete VIP level error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi xóa cấp độ VIP'
    })
  }
})

