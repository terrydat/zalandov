import { VipLevel } from '../../models'
import { connectMongoDB } from '../../utils/mongodb'
import { requireAdmin } from '../../utils/middleware'

export default defineEventHandler(async (event) => {
  try {
    // Kiểm tra quyền admin
    await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    const query = getQuery(event)
    const hasPagination = query.page !== undefined || query.limit !== undefined

    // Gọi không có page/limit (dropdown) → trả về toàn bộ
    if (!hasPagination) {
      const all = await VipLevel.find().sort({ order: 1 }).lean()
      return {
        success: true,
        data: all.map((v: any) => ({
          id: v._id.toString(),
          name: v.name,
          minAmount: v.minAmount,
          commission: v.commission,
          maxOrdersPerDay: v.maxOrdersPerDay,
          shieldClass: v.shieldClass,
          shieldText: v.shieldText,
          emoji: v.emoji,
          order: v.order,
          createdAt: v.createdAt,
          updatedAt: v.updatedAt
        }))
      }
    }

    const page = Math.max(1, parseInt(query.page as string) || 1)
    const rawLimit = parseInt(query.limit as string) || 10
    const limit = Math.min(100, Math.max(5, Number.isNaN(rawLimit) ? 10 : rawLimit))
    const skip = (page - 1) * limit
    const total = await VipLevel.countDocuments()
    const totalPages = Math.ceil(total / limit)

    const vipLevels = await VipLevel.find()
      .sort({ order: 1 })
      .skip(skip)
      .limit(limit)
      .lean()

    const list = vipLevels.map((vip: any) => ({
      id: vip._id.toString(),
      name: vip.name,
      minAmount: vip.minAmount,
      commission: vip.commission,
      maxOrdersPerDay: vip.maxOrdersPerDay,
      shieldClass: vip.shieldClass,
      shieldText: vip.shieldText,
      emoji: vip.emoji,
      order: vip.order,
      createdAt: vip.createdAt,
      updatedAt: vip.updatedAt
    }))

    return {
      success: true,
      data: list,
      pagination: { page, limit, total, totalPages }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Get VIP levels error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi lấy danh sách cấp độ VIP'
    })
  }
})

