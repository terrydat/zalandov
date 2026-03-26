import { User } from '../../models'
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
    const skip = (page - 1) * limit
    const search = (query.search as string) || ''

    // Xây dựng filter
    const filter: any = {}
    if (search) {
      filter.username = { $regex: search, $options: 'i' }
    }

    // Lấy tổng số users
    const total = await User.countDocuments(filter)
    const totalPages = Math.ceil(total / limit)

    // Lấy danh sách users
    const users = await User.find(filter)
      .select('-password') // Không trả về password
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    return {
      success: true,
      data: {
        users: users.map(user => ({
          id: user._id.toString(),
          username: user.username,
          referralCode: user.referralCode,
          role: user.role || 'user',
          balance: user.balance || 0,
          isLocked: !!(user as any).isLocked,
          isBlockedOrderSearch: !!(user as any).isBlockedOrderSearch,
          createdAt: user.createdAt
        })),
        currentPage: page,
        totalPages,
        total
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Get users error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi lấy danh sách người dùng'
    })
  }
})
