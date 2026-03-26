import { User, Transaction } from '../../../../../models'
import { connectMongoDB } from '../../../../../utils/mongodb'
import { requireAdmin, authenticateUser } from '../../../../../utils/middleware'
import { updateWaitingDepositOrders } from '../../../../../utils/updateWaitingDepositOrders'
import { defineEventHandler, createError, getRouterParam, readBody } from 'h3'

export default defineEventHandler(async (event) => {
  try {
    // Kiểm tra quyền admin và lấy thông tin admin
    await requireAdmin(event)
    const authUser = await authenticateUser(event)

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
    const { amount, note, method } = body

    // Kiểm tra amount
    if (!amount || typeof amount !== 'number' || amount <= 0) {
      throw createError({
        statusCode: 400,
        message: 'Số tiền nạp phải lớn hơn 0'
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

    // Cộng thêm số tiền vào số dư
    user.balance = (user.balance || 0) + amount
    await user.save()

    // Check và update waiting_deposit orders
    await updateWaitingDepositOrders(user._id)

    // Tạo transaction với trạng thái approved (vì admin đã xử lý)
    const transaction = new Transaction({
      userId: user._id,
      type: 'deposit',
      amount,
      method: method || 'bank', // Mặc định là bank nếu không chỉ định
      status: 'approved',
      transactionInfo: {},
      note: note || `Nạp tiền bởi admin`,
      processedBy: authUser.userId,
      processedAt: new Date()
    })

    await transaction.save()

    return {
      success: true,
      message: `Đã nạp ${amount.toLocaleString('vi-VN')} VNĐ thành công`,
      data: {
        userId: user._id.toString(),
        newBalance: user.balance,
        transactionId: transaction._id.toString()
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Add balance error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi nạp tiền'
    })
  }
})

