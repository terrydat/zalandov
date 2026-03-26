import { Order } from '../../../models'
import { connectMongoDB } from '../../../utils/mongodb'
import { authenticateUser } from '../../../utils/middleware'

export default defineEventHandler(async (event) => {
  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Xác thực người dùng
    const authUser = await authenticateUser(event)

    // Lấy query params
    const query = getQuery(event)
    const status = query.status as 'pending' | 'approved' | 'rejected' | 'cancelled' | undefined

    // Lấy thời gian hôm nay
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Tạo filter
    const filter: any = {
      userId: authUser.userId,
      createdAt: {
        $gte: today,
        $lt: tomorrow
      }
    }

    if (status) {
      filter.status = status
    }

    // Đếm số đơn hàng
    const count = await Order.countDocuments(filter)

    return {
      success: true,
      count
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Xử lý lỗi khác
    console.error('Count orders error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi đếm số đơn hàng'
    })
  }
})

