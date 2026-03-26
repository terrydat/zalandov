import { Event } from '../../models'
import { connectMongoDB } from '../../utils/mongodb'
import { requireAdmin } from '../../utils/middleware'

export default defineEventHandler(async (event) => {
  // Chỉ chấp nhận POST request
  if (getMethod(event) !== 'POST') {
    throw createError({
      statusCode: 405,
      message: 'Method not allowed'
    })
  }

  try {
    // Kiểm tra quyền admin
    await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy dữ liệu từ body
    const body = await readBody(event)
    const { title, image } = body

    // Validation
    if (!title || !title.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Tiêu đề sự kiện là bắt buộc'
      })
    }

    if (!image || !image.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Ảnh sự kiện là bắt buộc'
      })
    }

    // Tạo sự kiện mới
    const newEvent = await Event.create({
      title: title.trim(),
      image: image.trim()
    })

    return {
      success: true,
      message: 'Tạo sự kiện thành công',
      data: {
        id: newEvent._id.toString(),
        title: newEvent.title,
        image: newEvent.image,
        createdAt: newEvent.createdAt,
        updatedAt: newEvent.updatedAt
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Create event error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi tạo sự kiện'
    })
  }
})

