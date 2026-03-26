import { Product, VipLevel } from '../../models'
import { connectMongoDB } from '../../utils/mongodb'
import { requireAdmin } from '../../utils/middleware'
import mongoose from 'mongoose'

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
    const { name, price, levelId, image } = body

    // Validation
    if (!name || !name.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Tên sản phẩm là bắt buộc'
      })
    }

    if (price === undefined || price === null || typeof price !== 'number' || price < 0) {
      throw createError({
        statusCode: 400,
        message: 'Giá sản phẩm phải là số và không được âm'
      })
    }

    if (!levelId || !mongoose.Types.ObjectId.isValid(levelId)) {
      throw createError({
        statusCode: 400,
        message: 'ID cấp độ VIP không hợp lệ'
      })
    }

    // Kiểm tra xem level có tồn tại không
    const level = await VipLevel.findById(levelId)
    if (!level) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy cấp độ VIP'
      })
    }

    if (!image || !image.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Ảnh sản phẩm là bắt buộc'
      })
    }

    // Tạo sản phẩm mới
    const product = await Product.create({
      name: name.trim(),
      price,
      levelId,
      image: image.trim()
    })

    // Populate level để trả về thông tin đầy đủ
    await product.populate('levelId', 'name')

    return {
      success: true,
      message: 'Tạo sản phẩm thành công',
      data: {
        id: product._id.toString(),
        name: product.name,
        price: product.price,
        levelId: product.levelId._id.toString(),
        levelName: (product.levelId as any).name,
        image: product.image
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Create product error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi tạo sản phẩm'
    })
  }
})

