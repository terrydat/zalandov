import { Event } from '../models'
import { connectMongoDB } from '../utils/mongodb'

export default defineEventHandler(async (event) => {
  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy tất cả events, sắp xếp theo thời gian tạo mới nhất
    const events = await Event.find()
      .sort({ createdAt: -1 })
      .lean()

    return {
      success: true,
      data: events.map(evt => ({
        id: evt._id.toString(),
        title: evt.title,
        image: evt.image,
        createdAt: evt.createdAt,
        updatedAt: evt.updatedAt
      }))
    }
  } catch (error: any) {
    console.error('Get events error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi lấy danh sách sự kiện'
    })
  }
})

