import { Event } from '../../models'
import { connectMongoDB } from '../../utils/mongodb'
import { requireAdmin } from '../../utils/middleware'

export default defineEventHandler(async (event) => {
  try {
    // Kiểm tra quyền admin
    await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    const query = getQuery(event)
    const page = Math.max(1, parseInt(query.page as string) || 1)
    const rawLimit = parseInt(query.limit as string) || 10
    const limit = Math.min(100, Math.max(5, Number.isNaN(rawLimit) ? 10 : rawLimit))
    const skip = (page - 1) * limit

    const total = await Event.countDocuments()
    const totalPages = Math.ceil(total / limit)

    const events = await Event.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    return {
      success: true,
      data: events.map((evt: any) => ({
        id: evt._id.toString(),
        title: evt.title,
        image: evt.image,
        createdAt: evt.createdAt,
        updatedAt: evt.updatedAt
      })),
      pagination: { page, limit, total, totalPages }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Get events error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi lấy danh sách sự kiện'
    })
  }
})

