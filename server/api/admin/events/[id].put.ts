import { Event } from '../../../models'
import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'

export default defineEventHandler(async (event) => {
  // Chỉ chấp nhận PUT request
  if (getMethod(event) !== 'PUT') {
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

    // Lấy ID từ route params
    const id = getRouterParam(event, 'id')
    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'ID sự kiện là bắt buộc'
      })
    }

    // Lấy dữ liệu từ body
    const body = await readBody(event)
    const { title, image } = body

    // Validation
    if (title !== undefined && (!title || !title.trim())) {
      throw createError({
        statusCode: 400,
        message: 'Tiêu đề sự kiện không được để trống'
      })
    }

    if (image !== undefined && (!image || !image.trim())) {
      throw createError({
        statusCode: 400,
        message: 'Ảnh sự kiện không được để trống'
      })
    }

    // Tìm và cập nhật sự kiện
    const updateData: any = {}
    if (title !== undefined) updateData.title = title.trim()
    if (image !== undefined) updateData.image = image.trim()

    const updatedEvent = await Event.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )

    if (!updatedEvent) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy sự kiện'
      })
    }

    return {
      success: true,
      message: 'Cập nhật sự kiện thành công',
      data: {
        id: updatedEvent._id.toString(),
        title: updatedEvent.title,
        image: updatedEvent.image,
        createdAt: updatedEvent.createdAt,
        updatedAt: updatedEvent.updatedAt
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Update event error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi cập nhật sự kiện'
    })
  }
})

