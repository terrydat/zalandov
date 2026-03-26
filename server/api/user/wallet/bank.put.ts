import { User } from '../../../models'
import { authenticateUser } from '../../../utils/middleware'
import { connectMongoDB } from '../../../utils/mongodb'

export default defineEventHandler(async (event) => {
  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Xác thực người dùng
    const authUser = await authenticateUser(event)

    // Lấy body
    const body = await readBody(event)
    const { bankName, accountNumber, accountHolder, branch } = body

    // Validation
    if (!bankName || !accountNumber || !accountHolder) {
      throw createError({
        statusCode: 400,
        message: 'Vui lòng điền đầy đủ thông tin: Tên ngân hàng, Số tài khoản, Tên chủ tài khoản'
      })
    }

    // Tìm và cập nhật user
    const user = await User.findById(authUser.userId)
    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy người dùng'
      })
    }

    // Cập nhật thông tin ngân hàng
    user.bankAccount = {
      bankName: bankName.trim(),
      accountNumber: accountNumber.trim(),
      accountHolder: accountHolder.trim(),
      branch: branch?.trim() || undefined
    }

    await user.save()

    return {
      success: true,
      message: 'Cập nhật thông tin ngân hàng thành công',
      data: {
        bankAccount: user.bankAccount
      }
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Xử lý lỗi khác
    console.error('Update bank account error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi cập nhật thông tin ngân hàng'
    })
  }
})

