import { ReferralCode } from '../../../models'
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
        message: 'ID mã giới thiệu là bắt buộc'
      })
    }

    // Tìm mã giới thiệu
    const referralCode = await ReferralCode.findById(id)
    if (!referralCode) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy mã giới thiệu'
      })
    }

    // Lấy dữ liệu từ body
    const body = await readBody(event)
    const { code, isActive, usageLimit, description } = body

    // Nếu có code mới, kiểm tra trùng lặp
    if (code && code.trim().toUpperCase() !== referralCode.code) {
      const existingCode = await ReferralCode.findOne({ 
        code: code.trim().toUpperCase(),
        _id: { $ne: id }
      })
      if (existingCode) {
        throw createError({
          statusCode: 409,
          message: 'Mã giới thiệu đã tồn tại'
        })
      }
      referralCode.code = code.trim().toUpperCase()
    }

    // Cập nhật các trường khác
    if (isActive !== undefined) {
      referralCode.isActive = isActive
    }
    if (usageLimit !== undefined) {
      referralCode.usageLimit = usageLimit && usageLimit > 0 ? usageLimit : null
    }
    if (description !== undefined) {
      referralCode.description = description || ''
    }

    await referralCode.save()

    // Trả về thông tin mã giới thiệu đã cập nhật
    return {
      success: true,
      message: 'Cập nhật mã giới thiệu thành công',
      data: {
        id: (referralCode._id as any).toString(),
        code: referralCode.code,
        isActive: referralCode.isActive,
        usageLimit: referralCode.usageLimit,
        usedCount: referralCode.usedCount,
        createdBy: referralCode.createdBy,
        description: referralCode.description,
        createdAt: referralCode.createdAt,
        updatedAt: referralCode.updatedAt
      }
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Lỗi khác
    console.error('Update referral code error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi cập nhật mã giới thiệu'
    })
  }
})

