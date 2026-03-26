import { Order, User } from '../../../models'
import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'
import mongoose from 'mongoose'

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
        message: 'ID đơn hàng là bắt buộc'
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

    // Tìm order với populate user
    const order = await Order.findById(id).populate('userId')
    if (!order) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy đơn hàng'
      })
    }

    const oldStatus = order.status
    const user = order.userId as any

    // Không cho phép thay đổi nếu order đã được xử lý và không phải là thay đổi trạng thái hợp lệ
    // Không cho phép hủy duyệt (chuyển từ approved sang rejected/cancelled)
    const allowedTransitions: Record<string, string[]> = {
      'pending': ['approved', 'rejected', 'cancelled'],
      'approved': [], // Không cho phép thay đổi sau khi đã duyệt
      'rejected': ['approved'],
      'cancelled': []
    }

    if (oldStatus !== status && !allowedTransitions[oldStatus]?.includes(status)) {
      throw createError({
        statusCode: 400,
        message: `Không thể chuyển từ trạng thái ${oldStatus} sang ${status}`
      })
    }

    // Xử lý logic thay đổi số dư
    // Lưu ý: Trong orders.post.ts, khi tạo order thì commission đã được cộng vào balance và status là 'approved'
    // Vì vậy, ở đây chỉ xử lý các trường hợp thay đổi từ trạng thái khác
    
    // Nếu approve từ pending: cộng commission vào balance
    // (Trường hợp này có thể xảy ra nếu logic orders.post.ts thay đổi)
    if (status === 'approved' && oldStatus === 'pending') {
      if (user) {
        user.balance = (user.balance || 0) + order.commission
        await user.save()
      }
    }
    // Nếu approve lại từ rejected: cộng lại commission vào balance
    else if (status === 'approved' && oldStatus === 'rejected') {
      if (user) {
        user.balance = (user.balance || 0) + order.commission
        await user.save()
      }
    }

    // Cập nhật order
    order.status = status
    if (note !== undefined) {
      order.note = note
    }
    order.processedBy = new mongoose.Types.ObjectId(admin.userId)
    order.processedAt = new Date()
    await order.save()

    return {
      success: true,
      message: 'Cập nhật trạng thái đơn hàng thành công',
      data: {
        id: (order._id as mongoose.Types.ObjectId).toString(),
        status: order.status,
        note: order.note,
        processedAt: order.processedAt
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Update order error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi cập nhật đơn hàng'
    })
  }
})

