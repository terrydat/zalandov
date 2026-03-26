import { ReferralCode } from '../../models'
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
    const admin = await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy dữ liệu từ body
    const body = await readBody(event)
    const { code, isActive, usageLimit, description } = body

    // Validation
    if (!code || !code.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Mã giới thiệu là bắt buộc'
      })
    }

    // Kiểm tra mã đã tồn tại chưa
    const existingCode = await ReferralCode.findOne({ 
      code: code.trim().toUpperCase() 
    })
    if (existingCode) {
      throw createError({
        statusCode: 409,
        message: 'Mã giới thiệu đã tồn tại'
      })
    }

    // Tạo mã giới thiệu mới
    const newReferralCode = new ReferralCode({
      code: code.trim().toUpperCase(),
      isActive: isActive !== undefined ? isActive : true,
      usageLimit: usageLimit && usageLimit > 0 ? usageLimit : null,
      usedCount: 0,
      createdBy: admin.userId,
      description: description || ''
    })

    await newReferralCode.save()

    // Trả về thông tin mã giới thiệu
    return {
      success: true,
      message: 'Tạo mã giới thiệu thành công',
      data: {
        id: newReferralCode._id.toString(),
        code: newReferralCode.code,
        isActive: newReferralCode.isActive,
        usageLimit: newReferralCode.usageLimit,
        usedCount: newReferralCode.usedCount,
        createdBy: newReferralCode.createdBy,
        description: newReferralCode.description,
        createdAt: newReferralCode.createdAt,
        updatedAt: newReferralCode.updatedAt
      }
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Lỗi khác
    console.error('Create referral code error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi tạo mã giới thiệu'
    })
  }
})

