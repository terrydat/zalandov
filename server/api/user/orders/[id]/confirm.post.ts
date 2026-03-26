import { Order, User, Product, VipLevel } from '../../../../models'
import { connectMongoDB } from '../../../../utils/mongodb'
import { authenticateUser } from '../../../../utils/middleware'
import mongoose from 'mongoose'

/**
 * User xác nhận đơn hàng (chỉ đơn pending của chính mình).
 * Kiểm tra số dư >= giá đơn hàng; nếu không đủ thì trả lỗi. Nếu đủ thì cộng hoa hồng vào balance và chuyển đơn sang approved.
 */
export default defineEventHandler(async (event) => {
  if (getMethod(event) !== 'POST') {
    throw createError({
      statusCode: 405,
      message: 'Method not allowed'
    })
  }

  try {
    const authUser = await authenticateUser(event)
    await connectMongoDB()

    const id = getRouterParam(event, 'id')
    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'ID đơn hàng là bắt buộc'
      })
    }

    const order = await Order.findById(id).populate('userId')
    if (!order) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy đơn hàng'
      })
    }

    const orderUserId = (order.userId as any)?._id?.toString() || (order.userId as any)?.toString()
    if (orderUserId !== authUser.userId) {
      throw createError({
        statusCode: 403,
        message: 'Bạn không có quyền xác nhận đơn hàng này'
      })
    }

    if (order.status !== 'pending') {
      throw createError({
        statusCode: 400,
        message: 'Chỉ có thể xác nhận đơn hàng đang chờ xử lý'
      })
    }

    const user = order.userId as any
    if (!user) {
      throw createError({
        statusCode: 500,
        message: 'Không tìm thấy thông tin người dùng'
      })
    }

    // Kiểm tra số dư: phải đủ để xác nhận đơn (>= giá đơn hàng)
    const currentBalance = user.balance ?? 0
    const orderPrice = (order as any).productPrice ?? 0
    if (currentBalance < orderPrice) {
      throw createError({
        statusCode: 400,
        message: orderPrice > 0
          ? `Số dư không đủ để xác nhận đơn hàng. Bạn cần ít nhất ${orderPrice.toLocaleString('vi-VN')} $ (giá đơn hàng). Số dư hiện tại: ${currentBalance.toLocaleString('vi-VN')} $.`
          : 'Số dư không đủ để xác nhận đơn hàng'
      })
    }

    // Tính lại lợi nhuận theo % level khi submit order
    const product = await Product.findById((order as any).productId).lean()
    const level = product?.levelId
      ? await VipLevel.findById(product.levelId).lean()
      : null
    const commissionPercent = (level as any)?.commission ?? 0
    const commission = Math.round((orderPrice * commissionPercent / 100) * 100) / 100

    user.balance = currentBalance + commission
    await user.save()

    order.status = 'approved'
    ;(order as any).commission = commission
    order.processedAt = new Date()
    order.processedBy = new mongoose.Types.ObjectId(authUser.userId)
    await order.save()

    return {
      success: true,
      message: 'Xác nhận đơn hàng thành công. Hoa hồng đã được cộng vào số dư.',
      data: {
        orderId: (order._id as mongoose.Types.ObjectId).toString(),
        status: order.status,
        commissionAdded: commission,
        newBalance: user.balance
      }
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    console.error('Confirm order error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi xác nhận đơn hàng'
    })
  }
})
