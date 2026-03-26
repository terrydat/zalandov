import { VipLevel } from '../../../models'
import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'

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
    await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy ID từ route params
    const id = getRouterParam(event, 'id')
    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'ID cấp độ VIP là bắt buộc'
      })
    }

    // Lấy dữ liệu từ body
    const body = await readBody(event)
    const { name, minAmount, commission, maxOrdersPerDay, shieldClass, shieldText, emoji, order } = body

    // Validation
    if (name !== undefined && (!name || !name.trim())) {
      throw createError({
        statusCode: 400,
        message: 'Tên cấp độ VIP không được để trống'
      })
    }

    if (minAmount !== undefined && (typeof minAmount !== 'number' || minAmount < 0)) {
      throw createError({
        statusCode: 400,
        message: 'Số tiền tối thiểu phải là số và không được âm'
      })
    }

    if (commission !== undefined && (typeof commission !== 'number' || commission < 0 || commission > 100)) {
      throw createError({
        statusCode: 400,
        message: 'Hoa hồng (%) phải từ 0 đến 100'
      })
    }

    if (maxOrdersPerDay !== undefined && (typeof maxOrdersPerDay !== 'number' || maxOrdersPerDay < 1)) {
      throw createError({
        statusCode: 400,
        message: 'Đơn hàng tối đa trong ngày phải là số và lớn hơn 0'
      })
    }

    if (shieldClass !== undefined && (!shieldClass || !shieldClass.trim())) {
      throw createError({
        statusCode: 400,
        message: 'Shield class không được để trống'
      })
    }

    if (shieldText !== undefined && (!shieldText || !shieldText.trim())) {
      throw createError({
        statusCode: 400,
        message: 'Shield text không được để trống'
      })
    }

    // Tìm và cập nhật VIP level
    const updateData: any = {}
    if (name !== undefined) updateData.name = name.trim()
    if (minAmount !== undefined) updateData.minAmount = minAmount
    if (commission !== undefined) updateData.commission = commission
    if (maxOrdersPerDay !== undefined) updateData.maxOrdersPerDay = maxOrdersPerDay
    if (shieldClass !== undefined) updateData.shieldClass = shieldClass.trim()
    if (shieldText !== undefined) updateData.shieldText = shieldText.trim()
    if (emoji !== undefined) updateData.emoji = emoji || '🛡️'
    if (order !== undefined) updateData.order = order

    const vipLevel = await VipLevel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )

    if (!vipLevel) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy cấp độ VIP'
      })
    }

    return {
      success: true,
      message: 'Cập nhật cấp độ VIP thành công',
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

    console.error('Update VIP level error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi cập nhật cấp độ VIP'
    })
  }
})

