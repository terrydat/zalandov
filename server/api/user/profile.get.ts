import { User } from '../../models'
import { authenticateUser } from '../../utils/middleware'
import { connectMongoDB } from '../../utils/mongodb'
import { VipLevel } from '../../models'

export default defineEventHandler(async (event) => {
  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Xác thực người dùng
    const authUser = await authenticateUser(event)

    // Lấy thông tin user từ database
    const user = await User.findById(authUser.userId).lean()
    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy người dùng'
      })
    }

    // Lấy VIP level của user dựa trên balance
    const vipLevels = await VipLevel.find().sort({ minAmount: 1 }).lean()
    let currentVipLevel = null
    
    // Tìm VIP level phù hợp dựa trên balance
    for (let i = vipLevels.length - 1; i >= 0; i--) {
      if (user.balance >= vipLevels[i].minAmount) {
        currentVipLevel = vipLevels[i]
        break
      }
    }

    // Trả về thông tin user
    return {
      success: true,
      user: {
        id: user._id.toString(),
        username: user.username,
        referralCode: user.referralCode || '',
        role: user.role,
        balance: user.balance,
        avatar: user.avatar || null,
        vipLevel: currentVipLevel ? {
          name: currentVipLevel.name,
          shieldClass: currentVipLevel.shieldClass,
          shieldText: currentVipLevel.shieldText,
          emoji: currentVipLevel.emoji
        } : null,
        createdAt: user.createdAt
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
      message: error.message || 'Lỗi khi lấy thông tin người dùng'
    })
  }
})

