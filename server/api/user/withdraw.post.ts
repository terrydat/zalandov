import { User, Transaction } from '../../models'
import { authenticateUser } from '../../utils/middleware'
import { connectMongoDB } from '../../utils/mongodb'

export default defineEventHandler(async (event) => {
  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Xác thực người dùng
    const authUser = await authenticateUser(event)

    // Lấy body
    const body = await readBody(event)
    const { amount, method } = body

    // Validation
    if (!amount || typeof amount !== 'number' || amount <= 0) {
      throw createError({
        statusCode: 400,
        message: 'Số tiền rút phải lớn hơn 0'
      })
    }

    if (!method || !['bank', 'usdt'].includes(method)) {
      throw createError({
        statusCode: 400,
        message: 'Phương thức rút tiền không hợp lệ'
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

    // Kiểm tra số dư
    if (user.balance < amount) {
      throw createError({
        statusCode: 400,
        message: 'Số dư không đủ để thực hiện giao dịch'
      })
    }

    // Kiểm tra đã liên kết ví chưa
    if (method === 'bank' && !user.bankAccount) {
      throw createError({
        statusCode: 400,
        message: 'Bạn chưa liên kết tài khoản ngân hàng'
      })
    }

    if (method === 'usdt' && !user.usdtWallet) {
      throw createError({
        statusCode: 400,
        message: 'Bạn chưa liên kết ví USDT'
      })
    }

    // Trừ số dư tạm thời (sẽ được hoàn lại nếu bị từ chối)
    user.balance = user.balance - amount
    await user.save()

    // Tạo transaction với trạng thái pending
    const transactionInfo: any = {}
    if (method === 'bank' && user.bankAccount) {
      transactionInfo.bankName = user.bankAccount.bankName
      transactionInfo.accountNumber = user.bankAccount.accountNumber
      transactionInfo.accountHolder = user.bankAccount.accountHolder
      transactionInfo.branch = user.bankAccount.branch
    } else if (method === 'usdt' && user.usdtWallet) {
      transactionInfo.usdtAddress = user.usdtWallet.address
      transactionInfo.usdtNetwork = user.usdtWallet.network
    }

    const transaction = new Transaction({
      userId: user._id,
      type: 'withdraw',
      amount,
      method,
      status: 'pending',
      transactionInfo
    })

    await transaction.save()

    return {
      success: true,
      message: 'Yêu cầu rút tiền đã được gửi, đang chờ duyệt',
      data: {
        transactionId: transaction._id.toString(),
        amount,
        balance: user.balance,
        status: 'pending'
      }
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Xử lý lỗi khác
    console.error('Withdraw error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi rút tiền'
    })
  }
})

