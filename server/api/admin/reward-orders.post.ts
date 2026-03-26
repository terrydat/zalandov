import { RewardOrderConfig, User, Product, VipLevel } from '../../models'
import { connectMongoDB } from '../../utils/mongodb'
import { requireAdmin } from '../../utils/middleware'
import mongoose from 'mongoose'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    await connectMongoDB()

    const body = await readBody(event)
    const { userId, orderNumberInDay, productId } = body

    if (!userId || !orderNumberInDay || !productId) {
      throw createError({
        statusCode: 400,
        message: 'Thiếu userId, orderNumberInDay hoặc productId'
      })
    }

    const orderNum = parseInt(orderNumberInDay, 10)
    if (isNaN(orderNum) || orderNum < 1) {
      throw createError({
        statusCode: 400,
        message: 'Đơn số trong ngày phải là số nguyên dương'
      })
    }

    const user = await User.findById(userId)
    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy người dùng'
      })
    }

    const product = await Product.findById(productId).populate('levelId', 'name commission', VipLevel)
    if (!product) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy sản phẩm'
      })
    }

    const config = await RewardOrderConfig.findOneAndUpdate(
      {
        userId: new mongoose.Types.ObjectId(userId),
        orderNumberInDay: orderNum
      },
      {
        userId: new mongoose.Types.ObjectId(userId),
        orderNumberInDay: orderNum,
        productId: new mongoose.Types.ObjectId(productId)
      },
      { new: true, upsert: true }
    )

    return {
      success: true,
      message: 'Đã cài đặt đơn hàng thưởng',
      data: {
        id: config._id.toString(),
        userId: config.userId.toString(),
        orderNumberInDay: config.orderNumberInDay,
        productId: config.productId.toString(),
        productName: (product as any).name
      }
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    console.error('Reward order config error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi khi cài đặt đơn hàng thưởng'
    })
  }
})
