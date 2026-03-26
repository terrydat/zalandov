import { Product, VipLevel, IProduct } from '../../../models'
import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'
import mongoose from 'mongoose'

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
        message: 'ID sản phẩm là bắt buộc'
      })
    }

    // Lấy dữ liệu từ body
    const body = await readBody(event)
    const { name, price, levelId, image } = body

    // Validation
    if (name !== undefined && (!name || !name.trim())) {
      throw createError({
        statusCode: 400,
        message: 'Tên sản phẩm không được để trống'
      })
    }

    if (price !== undefined && (typeof price !== 'number' || price < 0)) {
      throw createError({
        statusCode: 400,
        message: 'Giá sản phẩm phải là số và không được âm'
      })
    }

    if (levelId !== undefined) {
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
    }

    if (image !== undefined && (!image || !image.trim())) {
      throw createError({
        statusCode: 400,
        message: 'Ảnh sản phẩm không được để trống'
      })
    }

    // Tìm và cập nhật sản phẩm
    const updateData: any = {}
    if (name !== undefined) updateData.name = name.trim()
    if (price !== undefined) updateData.price = price
    if (levelId !== undefined) updateData.levelId = levelId
    if (image !== undefined) updateData.image = image.trim()

    const product = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('levelId', 'name')

    if (!product) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy sản phẩm'
      })
    }

    const populatedProduct = product as unknown as IProduct & { levelId: { _id: mongoose.Types.ObjectId; name: string } } & { id: string }

    return {
      success: true,
      message: 'Cập nhật sản phẩm thành công',
      data: {
        id: populatedProduct.id || String((populatedProduct as any)._id),
        name: populatedProduct.name,
        price: populatedProduct.price,
        levelId: populatedProduct.levelId._id.toString(),
        levelName: populatedProduct.levelId.name,
        image: populatedProduct.image
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Update product error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi cập nhật sản phẩm'
    })
  }
})

