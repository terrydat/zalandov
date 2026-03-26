import { Transaction } from '../../models'
import { authenticateUser } from '../../utils/middleware'
import { connectMongoDB } from '../../utils/mongodb'

export default defineEventHandler(async (event) => {
  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Xác thực người dùng
    const authUser = await authenticateUser(event)

    // Lấy query params
    const query = getQuery(event)
    const page = parseInt(query.page as string) || 1
    const limit = parseInt(query.limit as string) || 20
    const type = query.type as 'deposit' | 'withdraw' | undefined
    const status = query.status as 'pending' | 'approved' | 'rejected' | 'cancelled' | undefined

    const skip = (page - 1) * limit

    // Tạo filter
    const filter: any = {
      userId: authUser.userId
    }

    if (type) {
      filter.type = type
    }

    if (status) {
      filter.status = status
    }

    // Lấy transactions
    const transactions = await Transaction.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    // Đếm tổng số
    const total = await Transaction.countDocuments(filter)

    // Format transactions
    const formattedTransactions = transactions.map((tx) => ({
      id: tx._id.toString(),
      type: tx.type,
      amount: tx.amount,
      method: tx.method,
      status: tx.status,
      transactionInfo: tx.transactionInfo,
      note: tx.note,
      processedAt: tx.processedAt,
      createdAt: tx.createdAt,
      updatedAt: tx.updatedAt
    }))

    return {
      success: true,
      data: {
        transactions: formattedTransactions,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Xử lý lỗi khác
    console.error('Get transactions error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Lỗi khi lấy lịch sử giao dịch'
    })
  }
})

