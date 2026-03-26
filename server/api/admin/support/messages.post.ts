import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'
import { SupportMessage } from '../../../models'

export default defineEventHandler(async (event) => {
  if (getMethod(event) !== 'POST') {
    throw createError({ statusCode: 405, message: 'Method not allowed' })
  }
  try {
    const admin = await requireAdmin(event)
    await connectMongoDB()

    const body = await readBody<{ userId: string; content?: string; imageUrl?: string }>(event)
    if (!body.userId) {
      throw createError({ statusCode: 400, message: 'Thiếu userId' })
    }
    if (!body.content && !body.imageUrl) {
      throw createError({ statusCode: 400, message: 'Nội dung hoặc hình ảnh là bắt buộc' })
    }

    const msg = await SupportMessage.create({
      userId: body.userId,
      senderId: admin.userId,
      senderRole: 'admin',
      content: body.content || undefined,
      imageUrl: body.imageUrl || undefined
    })

    return { success: true, data: msg.toObject() }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message || 'Lỗi gửi tin nhắn' })
  }
})
