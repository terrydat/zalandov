import { RewardOrderConfig } from '../../../models'
import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'

export default defineEventHandler(async (event) => {
  if (getMethod(event) !== 'DELETE') {
    throw createError({ statusCode: 405, message: 'Method not allowed' })
  }
  try {
    await requireAdmin(event)
    await connectMongoDB()
    const id = getRouterParam(event, 'id')
    if (!id) {
      throw createError({ statusCode: 400, message: 'ID là bắt buộc' })
    }
    const deleted = await RewardOrderConfig.findByIdAndDelete(id)
    if (!deleted) {
      throw createError({ statusCode: 404, message: 'Không tìm thấy cấu hình đơn hàng thưởng' })
    }
    return { success: true, message: 'Đã xóa đơn hàng thưởng' }
  } catch (error: any) {
    if (error.statusCode) throw error
    console.error('Delete reward order error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi khi xóa đơn hàng thưởng'
    })
  }
})
