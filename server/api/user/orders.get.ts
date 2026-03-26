import { Order, Product } from '../../models'
import { authenticateUser } from '../../utils/middleware'
import { connectMongoDB } from '../../utils/mongodb'

export default defineEventHandler(async (event) => {
  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Xác thực người dùng
    const authUser = await authenticateUser(event)

    // Lấy query params
    const query = getQuery(event)
    const page = parseInt(query.page as string) || 1
    const limit = parseInt(query.limit as string) || 20
    const status = query.status as 'pending' | 'approved' | 'rejected' | 'cancelled' | undefined

    const skip = (page - 1) * limit

    // Tạo filter
    const filter: any = {
      userId: authUser.userId
    }

    if (status) {
      filter.status = status
    }

    // Lấy orders với populate product để lấy image
    const orders = await Order.find(filter)
      .populate('productId', 'image name', Product)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    // Đếm tổng số
    const total = await Order.countDocuments(filter)

    // Format orders
    const formattedOrders = orders.map((order: any) => ({
      id: order._id.toString(),
      productId: order.productId?._id?.toString() || order.productId?.toString(),
      productName: order.productName,
      productPrice: order.productPrice,
      productImage: (order.productId as any)?.image || '',
      commission: order.commission,
      status: order.status,
      note: order.note,
      processedAt: order.processedAt,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    }))

    return {
      success: true,
      data: {
        orders: formattedOrders,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Xử lý lỗi khác
    console.error('Get orders error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi lấy danh sách đơn hàng'
    })
  }
})

