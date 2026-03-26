import { VipLevel } from '../models'
import { connectMongoDB } from '../utils/mongodb'

export default defineEventHandler(async (event) => {
  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy tất cả các cấp độ VIP, sắp xếp theo order
    const vipLevels = await VipLevel.find()
      .sort({ order: 1 })
      .lean()

    return {
      success: true,
      data: vipLevels.map((vip: any) => ({
        id: vip._id.toString(),
        name: vip.name,
        minAmount: vip.minAmount,
        commission: vip.commission,
        maxOrdersPerDay: vip.maxOrdersPerDay,
        shieldClass: vip.shieldClass,
        shieldText: vip.shieldText,
        emoji: vip.emoji,
        order: vip.order
      }))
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

