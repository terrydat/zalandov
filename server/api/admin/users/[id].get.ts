import { User } from '../../../models'
import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    await connectMongoDB()

    const userId = getRouterParam(event, 'id')
    if (!userId) {
      throw createError({
        statusCode: 400,
        message: 'Thiếu ID người dùng'
      })
    }

    const query = getQuery(event)
    const includePassword = query.includePassword === 'true' || query.includePassword === '1'

    let q = User.findById(userId)
    if (!includePassword) {
      q = q.select('-password')
    }
    const user = await q.lean()

    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy người dùng'
      })
    }

    const data: Record<string, unknown> = {
      id: user._id.toString(),
      username: user.username,
      referralCode: user.referralCode,
      referredBy: user.referredBy,
      role: user.role || 'user',
      balance: user.balance || 0,
      level: user.level ? user.level.toString() : null,
      avatar: user.avatar,
      bankAccount: user.bankAccount,
      usdtWallet: user.usdtWallet,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }

    if (includePassword && user.password) {
      data.password = user.password
    }

    return {
      success: true,
      data
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Get user error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi lấy thông tin người dùng'
    })
  }
})
