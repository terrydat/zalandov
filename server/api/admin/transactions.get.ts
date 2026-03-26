import { Transaction } from '../../models'
import { connectMongoDB } from '../../utils/mongodb'
import { requireAdmin } from '../../utils/middleware'

export default defineEventHandler(async (event) => {
  try {
    // Kiểm tra quyền admin
    await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy query params
    const query = getQuery(event)
    const page = Math.max(1, parseInt(query.page as string) || 1)
    const rawLimit = parseInt(query.limit as string) || 10
    const limit = Math.min(100, Math.max(5, Number.isNaN(rawLimit) ? 10 : rawLimit))
    const type = query.type as 'deposit' | 'withdraw' | undefined
    const status = query.status as 'pending' | 'approved' | 'rejected' | 'cancelled' | undefined

    const skip = (page - 1) * limit

    // Tạo filter
    const filter: any = {}

    if (type) {
      filter.type = type
    }

    if (status) {
      filter.status = status
    }

    // Lấy transactions với thông tin user
    const transactions = await Transaction.find(filter)
      .populate('userId', 'username referralCode')
      .populate('processedBy', 'username')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    // Đếm tổng số
    const total = await Transaction.countDocuments(filter)

    // Format transactions
    const formattedTransactions = transactions.map((tx: any) => ({
      id: tx._id.toString(),
      userId: tx.userId?._id?.toString() || '',
      userName: tx.userId?.username || 'N/A',
      userReferralCode: tx.userId?.referralCode || 'N/A',
      type: tx.type,
      amount: tx.amount,
      method: tx.method,
      status: tx.status,
      transactionInfo: tx.transactionInfo,
      note: tx.note,
      processedBy: tx.processedBy?._id?.toString() || null,
      processedByUsername: tx.processedBy?.username || null,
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
    if (error.statusCode) {
      throw error
    }

    console.error('Get transactions error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi lấy danh sách giao dịch'
    })
  }
})

