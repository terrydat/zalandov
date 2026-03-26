import { User } from '../../../../../models'
import { connectMongoDB } from '../../../../../utils/mongodb'
import { requireAdmin } from '../../../../../utils/middleware'

export default defineEventHandler(async (event) => {
  try {
    // Kiểm tra quyền admin
    await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy user ID từ route params
    const userId = getRouterParam(event, 'id')
    if (!userId) {
      throw createError({
        statusCode: 400,
        message: 'ID người dùng không hợp lệ'
      })
    }

    // Lấy body
    const body = await readBody(event)
    const { balance } = body

    // Kiểm tra balance
    if (typeof balance !== 'number' || balance < 0) {
      throw createError({
        statusCode: 400,
        message: 'Số dư phải là số không âm'
      })
    }

    // Tìm và cập nhật user
    const user = await User.findById(userId)
    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy người dùng'
      })
    }

    // Cập nhật số dư
    user.balance = balance
    await user.save()

    return {
      success: true,
      message: `Đã cập nhật số dư thành ${balance.toLocaleString('vi-VN')} VNĐ`,
      data: {
        userId: user._id.toString(),
        newBalance: user.balance
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Update balance error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi cập nhật số dư'
    })
  }
})

