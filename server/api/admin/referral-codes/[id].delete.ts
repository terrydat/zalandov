import { ReferralCode } from '../../../models'
import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'

export default defineEventHandler(async (event) => {
  // Chỉ chấp nhận DELETE request
  if (getMethod(event) !== 'DELETE') {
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

    // Tìm và xóa mã giới thiệu
    const referralCode = await ReferralCode.findByIdAndDelete(id)
    if (!referralCode) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy mã giới thiệu'
      })
    }

    return {
      success: true,
      message: 'Xóa mã giới thiệu thành công'
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Lỗi khác
    console.error('Delete referral code error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi xóa mã giới thiệu'
    })
  }
})

