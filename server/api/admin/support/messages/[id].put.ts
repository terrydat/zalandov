import { connectMongoDB } from '../../../../utils/mongodb'
import { requireAdmin } from '../../../../utils/middleware'
import { SupportMessage } from '../../../../models'

export default defineEventHandler(async (event) => {
  if (getMethod(event) !== 'PUT') {
    throw createError({ statusCode: 405, message: 'Method not allowed' })
  }
  try {
    await requireAdmin(event)
    await connectMongoDB()

    const id = getRouterParam(event, 'id')
    if (!id) {
      throw createError({ statusCode: 400, message: 'Thiếu id tin nhắn' })
    }

    const body = await readBody<{ content?: string; imageUrl?: string }>(event)
    const msg = await SupportMessage.findById(id)
    if (!msg) {
      throw createError({ statusCode: 404, message: 'Không tìm thấy tin nhắn' })
    }

    if (body.content !== undefined) msg.content = body.content
    if (body.imageUrl !== undefined) msg.imageUrl = body.imageUrl
    await msg.save()

    return { success: true, data: msg.toObject() }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message || 'Lỗi cập nhật' })
  }
})
