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
    const { address, network } = body

    // Validation
    if (!address) {
      throw createError({
        statusCode: 400,
        message: 'Vui lòng nhập địa chỉ ví USDT'
      })
    }

    // Validate network
    const validNetworks = ['TRC20', 'ERC20', 'BEP20']
    const selectedNetwork = network || 'TRC20'
    if (!validNetworks.includes(selectedNetwork)) {
      throw createError({
        statusCode: 400,
        message: 'Mạng không hợp lệ. Chỉ chấp nhận: TRC20, ERC20, BEP20'
      })
    }

    // Basic address validation (ít nhất 25 ký tự cho địa chỉ crypto)
    if (address.trim().length < 25) {
      throw createError({
        statusCode: 400,
        message: 'Địa chỉ ví không hợp lệ'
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

    // Cập nhật thông tin ví USDT
    user.usdtWallet = {
      address: address.trim(),
      network: selectedNetwork
    }

    await user.save()

    return {
      success: true,
      message: 'Cập nhật thông tin ví USDT thành công',
      data: {
        usdtWallet: user.usdtWallet
      }
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Xử lý lỗi khác
    console.error('Update USDT wallet error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi cập nhật thông tin ví USDT'
    })
  }
})

