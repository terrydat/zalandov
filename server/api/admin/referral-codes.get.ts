import { ReferralCode } from '../../models'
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
    const isActive = query.isActive !== undefined ? query.isActive === 'true' : undefined

    // Xây dựng filter
    const filter: any = {}
    if (search) {
      filter.code = { $regex: search, $options: 'i' }
    }
    if (isActive !== undefined) {
      filter.isActive = isActive
    }

    // Lấy tổng số mã giới thiệu
    const total = await ReferralCode.countDocuments(filter)
    const totalPages = Math.ceil(total / limit)

    // Lấy danh sách mã giới thiệu
    const referralCodes = await ReferralCode.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    return {
      success: true,
      data: {
        referralCodes: referralCodes.map(code => ({
          id: code._id.toString(),
          code: code.code,
          isActive: code.isActive,
          usageLimit: code.usageLimit,
          usedCount: code.usedCount,
          createdBy: code.createdBy,
          description: code.description,
          createdAt: code.createdAt,
          updatedAt: code.updatedAt
        })),
        currentPage: page,
        totalPages,
        total,
        limit
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Get referral codes error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi lấy danh sách mã giới thiệu'
    })
  }
})

