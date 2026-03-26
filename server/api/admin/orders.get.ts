import { Order, Product, User } from '../../models'
import { connectMongoDB } from '../../utils/mongodb'
import { requireAdmin } from '../../utils/middleware'

export default defineEventHandler(async (event) => {
  try {
    // Kiểm tra quyền admin
    await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy query params
    const query = getQuery(event)
    const page = Math.max(1, parseInt(query.page as string) || 1)
    const rawLimit = parseInt(query.limit as string) || 10
    const limit = Math.min(100, Math.max(5, Number.isNaN(rawLimit) ? 10 : rawLimit))
    const status = query.status as 'pending' | 'approved' | 'rejected' | 'cancelled' | undefined
    const searchUsername = query.searchUsername as string | undefined

    const skip = (page - 1) * limit

    // Tạo filter
    const filter: any = {}

    if (status) {
      filter.status = status
    }

    // Nếu có tìm kiếm theo họ tên
    if (searchUsername && searchUsername.trim()) {
      const users = await User.find({
        username: { $regex: searchUsername.trim(), $options: 'i' }
      }).select('_id').lean()
      
      const userIds = users.map(u => u._id)
      filter.userId = { $in: userIds }
    }

    // Lấy orders với populate user và product
    const orders = await Order.find(filter)
      .populate('userId', 'username referralCode', User)
      .populate('productId', 'image name', Product)
      .populate('processedBy', 'username', User)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    // Đếm tổng số
    const total = await Order.countDocuments(filter)

    // Format orders
    const formattedOrders = orders.map((order: any) => ({
      id: order._id.toString(),
      userId: order.userId?._id?.toString() || '',
      userName: order.userId?.username || 'N/A',
      userReferralCode: order.userId?.referralCode || 'N/A',
      productId: order.productId?._id?.toString() || order.productId?.toString() || '',
      productName: order.productName,
      productPrice: order.productPrice,
      productImage: (order.productId as any)?.image || '',
      commission: order.commission,
      status: order.status,
      note: order.note,
      processedBy: order.processedBy?._id?.toString() || null,
      processedByUsername: order.processedBy?.username || null,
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
    if (error.statusCode) {
      throw error
    }

    console.error('Get orders error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi lấy danh sách đơn hàng'
    })
  }
})

