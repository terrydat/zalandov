/// <reference types="nuxt" />
import { Order, User, Product, VipLevel } from '../../../../models'
import { connectMongoDB } from '../../../../utils/mongodb'
import { authenticateUser } from '../../../../utils/middleware'
import mongoose from 'mongoose'
import { defineEventHandler, getMethod, createError, getRouterParam } from 'h3'

/**
 * User gửi hàng ngay (confirm order)
 * - Nếu số dư >= giá đơn hàng: approved + trừ tiền + cộng hoa hồng
 * - Nếu số dư < giá đơn hàng: waiting_deposit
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

    // **SỬA LẠI LOGIC:** Chỉ cho phép "Gửi hàng" từ 'pending' hoặc 'waiting_deposit'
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

    // Xử lý dựa trên trạng thái hiện tại của đơn hàng
    if (order.status === 'pending') {
      // Lần đầu gửi hàng: Trừ tiền, cho phép số dư âm
      user.balance = currentBalance - orderPrice + commission
      await user.save()

      // Dựa vào số dư MỚI để quyết định trạng thái tiếp theo
      if (user.balance < 0) {
        order.status = 'waiting_deposit'
        await order.save()

        return {
          success: true,
          message: 'Số dư không đủ, hãy nạp thêm tiền để hoàn tất đơn hàng',
          data: { status: 'waiting_deposit', newBalance: user.balance },
        }
      } else {
        order.status = 'approved'
        order.processedAt = new Date()
        await order.save()

        return {
          success: true,
          message: 'Gửi hàng thành công. Hoa hồng đã được cộng vào số dư.',
          data: { status: 'approved', newBalance: user.balance },
        }
      }
    } else { // order.status === 'waiting_deposit'
      // Người dùng nhấn "Gửi hàng ngay" lần nữa khi đang chờ nạp.
      // Chỉ kiểm tra lại số dư, KHÔNG trừ tiền lần nữa.
      if (user.balance < 0) {
        // Nếu số dư vẫn âm, báo lỗi theo yêu cầu
        throw createError({
          statusCode: 400,
          message: 'Vui lòng nạp tiền để hoàn thành đơn hàng',
        })
      } else {
        // Số dư đã dương, duyệt đơn hàng (phòng trường hợp process tự động lỗi)
        order.status = 'approved'
        order.processedAt = new Date()
        await order.save()

        return {
          success: true,
          message: 'Đơn hàng đã được hoàn thành.',
          data: { status: 'approved', newBalance: user.balance },
        }
      }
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
