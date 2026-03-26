import { User } from '../../../models'
import { authenticateUser } from '../../../utils/middleware'
import { connectMongoDB } from '../../../utils/mongodb'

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

    // Trả về thông tin wallet
    return {
      success: true,
      data: {
        bankAccount: user.bankAccount || null,
        usdtWallet: user.usdtWallet || null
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
      message: error.message || 'Lỗi khi lấy thông tin ví'
    })
  }
})

