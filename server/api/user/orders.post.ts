import { User, Product, Order, VipLevel } from '../../models'
import { connectMongoDB } from '../../utils/mongodb'
import { authenticateUser } from '../../utils/middleware'
import mongoose from 'mongoose'
import { defineEventHandler, readBody, createError } from 'h3'

export default defineEventHandler(async (event) => {
  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Xác thực người dùng
    const authUser = await authenticateUser(event)

    // Lấy body
    const body = await readBody(event)
    const { productId } = body

    // Validation
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      throw createError({
        statusCode: 400,
        message: 'ID sản phẩm không hợp lệ'
      })
    }

    // Tìm user
    const user = await User.findById(authUser.userId)
    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy người dùng'
      })
    }

    // **SỬA LẠI DỨT ĐIỂM:** Chặn tạo đơn hàng nếu số dư đang âm.
    if (user.balance < 0) {
      throw createError({
        statusCode: 400, // Bad Request
        message: 'Số dư của bạn đang âm. Vui lòng nạp tiền để tạo đơn hàng mới.'
      })
    }

    // Tìm sản phẩm
    const product = await Product.findById(productId)
    if (!product) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy sản phẩm'
      })
    }

    // Kiểm tra xem user có đủ level để mua sản phẩm không
    const productLevel = await VipLevel.findById(product.levelId)
    if (!productLevel) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy cấp độ VIP của sản phẩm'
      })
    }

    // Lấy tất cả VIP levels để kiểm tra level của user
    const vipLevels = await VipLevel.find().sort({ minAmount: 1 }).lean()
    let currentVipLevel = null
    
    // Tìm VIP level phù hợp dựa trên balance
    for (let i = vipLevels.length - 1; i >= 0; i--) {
      if (user.balance >= vipLevels[i].minAmount) {
        currentVipLevel = vipLevels[i]
        break
      }
    }

    // Nếu không tìm thấy level, dùng level thấp nhất
    if (!currentVipLevel && vipLevels.length > 0) {
      currentVipLevel = vipLevels[0]
    }

    // Kiểm tra level của user có phù hợp với sản phẩm không
    if (!currentVipLevel || currentVipLevel._id.toString() !== product.levelId.toString()) {
      throw createError({
        statusCode: 400,
        message: 'Sản phẩm này không phù hợp với cấp độ VIP của bạn'
      })
    }

    // Không tạo đơn mới nếu đã có đơn pending — user cần xác nhận đơn đó qua /api/user/orders/[id]/confirm
    const pendingOrder = await Order.findOne({
      userId: user._id,
      status: 'pending'
    })
    if (pendingOrder) {
      throw createError({
        statusCode: 400,
        message: 'Bạn đã có đơn hàng đang chờ. Vui lòng xác nhận đơn đó trước khi tạo đơn mới.'
      })
    }

    // Kiểm tra số đơn trong ngày
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayOrdersCount = await Order.countDocuments({
      userId: user._id,
      status: 'approved',
      createdAt: {
        $gte: today,
        $lt: tomorrow
      }
    })

    if (todayOrdersCount >= (currentVipLevel.maxOrdersPerDay || 40)) {
      throw createError({
        statusCode: 400,
        message: `Bạn đã đạt giới hạn ${currentVipLevel.maxOrdersPerDay || 40} đơn hàng trong ngày`
      })
    }

    // Tính lợi nhuận: commission luôn là % giá đơn
    const commissionPercent = (productLevel as any)?.commission ?? 0
    const commission = Math.round((product.price * commissionPercent / 100) * 100) / 100

    // Khi đơn ở trạng thái pending, số dư hiển thị phải là x - y.
    user.balance = (user.balance || 0) - (product.price || 0)
    await user.save()

    // Tạo đơn hàng với trạng thái pending
    const order = await Order.create({
      userId: user._id,
      productId: product._id,
      productName: product.name,
      productPrice: product.price,
      commission: commission,
      status: 'pending' // Luôn là pending khi tạo
    })

    return {
      success: true,
      message: 'Tạo đơn hàng thành công, vui lòng xác nhận để gửi hàng.',
      data: {
        orderId: (order as any)._id.toString(),
        productName: product.name,
        productPrice: product.price,
        commission: commission,
        status: 'pending',
        currentBalance: user.balance // Sau khi đã trừ x - y
      }
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Xử lý lỗi khác
    console.error('Create order error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi đặt hàng'
    })
  }
})

