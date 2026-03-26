import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'
import { SupportMessage, User } from '../../../models'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    await connectMongoDB()

    const messages = await SupportMessage.aggregate([
      { $match: { isDeleted: false } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$userId',
          lastMessage: { $first: '$$ROOT' },
          unreadCount: { $sum: 1 }
        }
      },
      { $sort: { 'lastMessage.createdAt': -1 } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDoc'
        }
      },
      { $unwind: { path: '$userDoc', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          userId: '$_id',
          username: '$userDoc.username',
          lastMessage: 1,
          lastAt: '$lastMessage.createdAt'
        }
      }
    ])

    const list = messages.map((m: any) => ({
      userId: m.userId,
      username: m.username || 'N/A',
      lastMessage: m.lastMessage?.content || (m.lastMessage?.imageUrl ? '[Hình ảnh]' : ''),
      lastAt: m.lastAt
    }))

    return { success: true, data: list }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message || 'Lỗi tải danh sách' })
  }
})
