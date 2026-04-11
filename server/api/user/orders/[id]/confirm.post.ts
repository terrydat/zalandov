/// <reference types="nuxt" />
import { Order, User, Product, VipLevel } from '../../../../models'
import { connectMongoDB } from '../../../../utils/mongodb'
import { authenticateUser } from '../../../../utils/middleware'
import mongoose from 'mongoose'
import { defineEventHandler, getMethod, createError, getRouterParam } from 'h3'

/**
 * User gửi hàng ngay (confirm order)
 * - Khi đơn đang xử lý (pending): số dư hiện tại đã là x - y
 * - User nhấn gửi hàng ngay: cộng y + lợi nhuận, chuyển đơn sang approved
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

    // Chỉ cho phép "Gửi hàng" từ 'pending' hoặc 'waiting_deposit'
    if (order.status !== 'pending' && order.status !== 'waiting_deposit') {
      throw createError({
        statusCode: 400,
        message: 'Không thể gửi hàng từ trạng thái hiện tại.'
      })
    }

    const user = order.userId as any
    if (!user) {
      throw createError({
        statusCode: 500,
        message: 'Không tìm thấy thông tin người dùng'
      })
    }

    const currentBalance = user.balance ?? 0
    const orderPrice = order.productPrice ?? 0
    const commission = order.commission ?? 0

    const isWaitingRetry = order.status === 'waiting_deposit' || order.note === 'insufficient_balance'

    // Bước 2 (đơn hàng đang chờ):
    // chỉ thành công nếu số dư hiện tại >= 0 (dương hoặc bằng 0).
    // Nếu vẫn âm, thì yêu cầu nạp thêm tiền.
    if (isWaitingRetry) {
      if (currentBalance < 0) {
        order.status = 'pending'
        order.note = 'insufficient_balance'
        await order.save()

        return {
          success: true,
          message: 'Số dư không đủ',
          data: { status: 'pending', newBalance: currentBalance, requiresTopUp: true }
        }
      }

      user.balance = currentBalance + orderPrice + commission
      await user.save()

      order.status = 'approved'
      order.note = ''
      order.processedAt = new Date()
      await order.save()

      return {
        success: true,
        message: 'Gửi hàng thành công. Đã cộng giá đơn và lợi nhuận vào số dư.',
        data: { status: 'approved', newBalance: user.balance, requiresTopUp: false }
      }
    }

    // Bước 2 (lần nhấn gửi đầu tiên sau khi quay):
    // - Nếu (x - y) >= 0: thành công
    // - Nếu (x - y) < 0: báo thiếu số dư và giữ đơn ở trạng thái chờ xử lý
    if (currentBalance < 0) {
      order.status = 'pending'
      order.note = 'insufficient_balance'
      await order.save()

      return {
        success: true,
        message: 'Số dư không đủ',
        data: { status: 'pending', newBalance: currentBalance, requiresTopUp: true }
      }
    }

    user.balance = currentBalance + orderPrice + commission
    await user.save()

    order.status = 'approved'
    order.note = ''
    order.processedAt = new Date()
    await order.save()

    return {
      success: true,
      message: 'Gửi hàng thành công. Đã cộng giá đơn và lợi nhuận vào số dư.',
      data: { status: 'approved', newBalance: user.balance, requiresTopUp: false }
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    console.error('Confirm order error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi gửi hàng'
    })
  }
})
