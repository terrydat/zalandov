import { RewardOrderConfig, User, Product } from '../../models'
import { connectMongoDB } from '../../utils/mongodb'
import { requireAdmin } from '../../utils/middleware'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    await connectMongoDB()

    const query = getQuery(event)
    const userId = query.userId as string | undefined

    if (userId) {
      const configs = await RewardOrderConfig.find({ userId })
        .populate('productId', 'name price image levelId', Product)
        .sort({ orderNumberInDay: 1 })
        .lean()
      return {
        success: true,
        data: configs.map((c: any) => ({
          id: c._id.toString(),
          userId: c.userId?.toString(),
          orderNumberInDay: c.orderNumberInDay,
          productId: c.productId?._id?.toString(),
          productName: c.productId?.name,
          productPrice: c.productId?.price,
          productImage: c.productId?.image,
          levelId: c.productId?.levelId?.toString?.() || c.productId?.levelId?.toString?.()
        }))
      }
    }

    const configs = await RewardOrderConfig.find()
      .populate('userId', 'username referralCode', User)
      .populate('productId', 'name price image', Product)
      .sort({ updatedAt: -1 })
      .lean()

    return {
      success: true,
      data: configs.map((c: any) => ({
        id: c._id.toString(),
        userId: c.userId?._id?.toString(),
        userName: c.userId?.username,
        userReferralCode: c.userId?.referralCode,
        orderNumberInDay: c.orderNumberInDay,
        productId: c.productId?._id?.toString(),
        productName: c.productId?.name,
        productPrice: c.productId?.price,
        productImage: c.productId?.image
      }))
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    console.error('Get reward orders error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi khi lấy cấu hình đơn hàng thưởng'
    })
  }
})
