import { connectMongoDB } from '../../utils/mongodb'
import { authenticateUser } from '../../utils/middleware'
import { SupportMessage } from '../../models'

export default defineEventHandler(async (event) => {
  try {
    const auth = await authenticateUser(event)
    await connectMongoDB()

    const messages = await SupportMessage.find({ userId: auth.userId, isDeleted: false })
      .sort({ createdAt: 1 })
      .lean()

    return { success: true, data: messages }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message || 'Lỗi tải tin nhắn' })
  }
})
