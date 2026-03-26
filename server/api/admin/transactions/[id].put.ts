import { Transaction, User } from '../../../models'
import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'
import { updateWaitingDepositOrders } from '../../../utils/updateWaitingDepositOrders'
import { defineEventHandler, getMethod, createError, getRouterParam, readBody } from 'h3'

export default defineEventHandler(async (event) => {
  // Chỉ chấp nhận PUT request
  if (getMethod(event) !== 'PUT') {
    throw createError({
      statusCode: 405,
      message: 'Method not allowed'
    })
  }

  try {
    // Kiểm tra quyền admin
    const admin = await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy ID từ route params
    const id = getRouterParam(event, 'id')
    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'ID giao dịch là bắt buộc'
      })
    }

    // Lấy dữ liệu từ body
    const body = await readBody(event)
    const { status, note } = body

    // Validation
    if (!status || !['pending', 'approved', 'rejected', 'cancelled'].includes(status)) {
      throw createError({
        statusCode: 400,
        message: 'Trạng thái không hợp lệ'
      })
    }

    // Tìm transaction
    const transaction = await Transaction.findById(id).populate('userId')
    if (!transaction) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy giao dịch'
      })
    }

    // Nếu transaction đã được xử lý, không cho phép thay đổi trạng thái
    if (transaction.status !== 'pending' && status !== transaction.status) {
      throw createError({
        statusCode: 400,
        message: 'Giao dịch đã được xử lý, không thể thay đổi trạng thái'
      })
    }

    const oldStatus = transaction.status
    const user = transaction.userId as any

    // Cập nhật transaction
    transaction.status = status
    if (note !== undefined) {
      transaction.note = note
    }
    transaction.processedBy = admin.userId
    transaction.processedAt = new Date()
    await transaction.save()

    // Xử lý số dư cho withdraw transactions
    if (transaction.type === 'withdraw') {
      if (status === 'approved' && oldStatus === 'pending') {
        // Số dư đã được trừ khi tạo transaction, không cần làm gì
      } else if (status === 'rejected' && oldStatus === 'pending') {
        // Hoàn lại số dư cho user
        if (user) {
          user.balance += transaction.amount
          await user.save()
        }
      } else if (status === 'approved' && oldStatus === 'rejected') {
        // Trừ lại số dư khi approve lại sau khi reject
        if (user) {
          if (user.balance < transaction.amount) {
            throw createError({
              statusCode: 400,
              message: 'Số dư người dùng không đủ để duyệt lại giao dịch'
            })
          }
          user.balance -= transaction.amount
          await user.save()
        }
      } else if (status === 'rejected' && oldStatus === 'approved') {
        // Hoàn lại số dư khi reject sau khi approve (không nên xảy ra nhưng để an toàn)
        if (user) {
          user.balance += transaction.amount
          await user.save()
        }
      }
    }

    // Xử lý số dư cho deposit transactions
    if (transaction.type === 'deposit') {
      if (status === 'approved' && oldStatus === 'pending') {
        // Cộng số dư cho user
        if (user) {
          user.balance += transaction.amount
          await user.save()

          // Check và update waiting_deposit orders
          await updateWaitingDepositOrders(user._id)
        }
      } else if (status === 'rejected' && oldStatus === 'approved') {
        // Trừ lại số dư khi reject sau khi approve
        if (user) {
          if (user.balance < transaction.amount) {
            throw createError({
              statusCode: 400,
              message: 'Số dư người dùng không đủ để hoàn tác giao dịch'
            })
          }
          user.balance -= transaction.amount
          await user.save()
        }
      }
    }

    return {
      success: true,
      message: 'Cập nhật trạng thái giao dịch thành công',
      data: {
        id: transaction._id.toString(),
        status: transaction.status,
        note: transaction.note,
        processedAt: transaction.processedAt
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Update transaction error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi cập nhật giao dịch'
    })
  }
})

