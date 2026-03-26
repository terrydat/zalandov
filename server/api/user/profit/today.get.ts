import { Order } from '../../../models'
import { authenticateUser } from '../../../utils/middleware'
import { connectMongoDB } from '../../../utils/mongodb'

export default defineEventHandler(async (event) => {
  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Xác thực người dùng
    const authUser = await authenticateUser(event)

    // Lấy thời gian hôm nay
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Lấy tất cả orders approved trong ngày hôm nay
    const todayOrders = await Order.find({
      userId: authUser.userId,
      status: 'approved',
      createdAt: {
        $gte: today,
        $lt: tomorrow
      }
    }).lean()

    // Tính tổng commission (lợi nhuận)
    const todayProfit = todayOrders.reduce((sum, order) => {
      return sum + (order.commission || 0)
    }, 0)

    return {
      success: true,
      data: {
        todayProfit
      }
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Xử lý lỗi khác
    throw createError({
      statusCode: 500,
      message: error.message || 'Lỗi khi lấy lợi nhuận hôm nay'
    })
  }
})

