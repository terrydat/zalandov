import { connectMongoDB } from '../../utils/mongodb'
import { authenticateUser } from '../../utils/middleware'
import { SupportMessage } from '../../models'

export default defineEventHandler(async (event) => {
  if (getMethod(event) !== 'POST') {
    throw createError({ statusCode: 405, message: 'Method not allowed' })
  }
  try {
    const auth = await authenticateUser(event)
    await connectMongoDB()

    const body = await readBody<{ content?: string; imageUrl?: string }>(event)
    if (!body.content && !body.imageUrl) {
      throw createError({ statusCode: 400, message: 'Nội dung hoặc hình ảnh là bắt buộc' })
    }

    const msg = await SupportMessage.create({
      userId: auth.userId,
      senderId: auth.userId,
      senderRole: 'user',
      content: body.content || undefined,
      imageUrl: body.imageUrl || undefined
    })

    const doc = msg.toObject()
    return { success: true, data: doc }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message || 'Lỗi gửi tin nhắn' })
  }
})
