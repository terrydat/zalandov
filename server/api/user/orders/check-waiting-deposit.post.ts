/// <reference types="nuxt" />
import { Order, User } from '../../../models'
import { connectMongoDB } from '../../../utils/mongodb'
import { authenticateUser } from '../../../utils/middleware'
import { updateWaitingDepositOrders } from '../../../utils/updateWaitingDepositOrders'
import { defineEventHandler, getMethod, createError } from 'h3'

/**
 * User check & update waiting_deposit orders
 * Nếu số dư đủ, tự động chuyển sang approved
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

    // Update waiting_deposit orders
    const result = await updateWaitingDepositOrders(authUser.userId)

    // Lấy danh sách updated orders
    const orders = await Order.find({
      userId: authUser.userId,
      status: { $in: ['waiting_deposit', 'approved'] }
    }).sort({ createdAt: -1 })

    return {
      success: true,
      message: 'Kiểm tra và cập nhật đơn hàng thành công',
      data: {
        updatedCount: result?.updatedCount ?? 0,
        orders: orders.map((order: any) => ({
          id: order._id.toString(),
          status: order.status,
          productPrice: order.productPrice,
          commission: order.commission,
          createdAt: order.createdAt
        }))
      }
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    console.error('Check waiting deposit orders error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi kiểm tra đơn hàng'
    })
  }
})
