import { VipLevel } from '../../models'
import { connectMongoDB } from '../../utils/mongodb'
import { requireAdmin } from '../../utils/middleware'

export default defineEventHandler(async (event) => {
  // Chỉ chấp nhận POST request
  if (getMethod(event) !== 'POST') {
    throw createError({
      statusCode: 405,
      message: 'Method not allowed'
    })
  }

  try {
    // Kiểm tra quyền admin
    await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy dữ liệu từ body
    const body = await readBody(event)
    const { name, minAmount, commission, maxOrdersPerDay, shieldClass, shieldText, emoji, order } = body

    // Validation
    if (!name || !name.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Tên cấp độ VIP là bắt buộc'
      })
    }

    if (minAmount === undefined || minAmount === null || typeof minAmount !== 'number' || minAmount < 0) {
      throw createError({
        statusCode: 400,
        message: 'Số tiền tối thiểu phải là số và không được âm'
      })
    }

    if (commission === undefined || commission === null || typeof commission !== 'number' || commission < 0 || commission > 100) {
      throw createError({
        statusCode: 400,
        message: 'Hoa hồng (%) phải từ 0 đến 100'
      })
    }

    if (maxOrdersPerDay === undefined || maxOrdersPerDay === null || typeof maxOrdersPerDay !== 'number' || maxOrdersPerDay < 1) {
      throw createError({
        statusCode: 400,
        message: 'Đơn hàng tối đa trong ngày phải là số và lớn hơn 0'
      })
    }

    if (!shieldClass || !shieldClass.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Shield class là bắt buộc'
      })
    }

    if (!shieldText || !shieldText.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Shield text là bắt buộc'
      })
    }

    // Tìm order lớn nhất nếu không có order được cung cấp
    let finalOrder = order
    if (finalOrder === undefined || finalOrder === null) {
      const maxOrderVip = await VipLevel.findOne().sort({ order: -1 }).lean()
      finalOrder = maxOrderVip ? maxOrderVip.order + 1 : 0
    }

    // Tạo cấp độ VIP mới
    const vipLevel = await VipLevel.create({
      name: name.trim(),
      minAmount,
      commission,
      maxOrdersPerDay,
      shieldClass: shieldClass.trim(),
      shieldText: shieldText.trim(),
      emoji: emoji || '🛡️',
      order: finalOrder
    })

    return {
      success: true,
      message: 'Tạo cấp độ VIP thành công',
      data: {
        id: vipLevel._id.toString(),
        name: vipLevel.name,
        minAmount: vipLevel.minAmount,
        commission: vipLevel.commission,
        maxOrdersPerDay: vipLevel.maxOrdersPerDay,
        shieldClass: vipLevel.shieldClass,
        shieldText: vipLevel.shieldText,
        emoji: vipLevel.emoji,
        order: vipLevel.order
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Create VIP level error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi tạo cấp độ VIP'
    })
  }
})

