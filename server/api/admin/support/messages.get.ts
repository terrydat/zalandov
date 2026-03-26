import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'
import { SupportMessage } from '../../../models'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    await connectMongoDB()

    const userId = getQuery(event).userId
    if (!userId) {
      throw createError({ statusCode: 400, message: 'Thiếu userId' })
    }

    const messages = await SupportMessage.find({
      userId,
      isDeleted: false
    })
      .sort({ createdAt: 1 })
      .lean()

    return { success: true, data: messages }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message || 'Lỗi tải tin nhắn' })
  }
})
