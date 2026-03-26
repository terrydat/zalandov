import { Product, VipLevel } from '../../models'
import { connectMongoDB } from '../../utils/mongodb'
import { requireAdmin } from '../../utils/middleware'

export default defineEventHandler(async (event) => {
  try {
    // Kiểm tra quyền admin
    await requireAdmin(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    const query = getQuery(event)
    const levelId = query.levelId as string | undefined
    const filter: any = {}
    if (levelId && levelId.trim()) {
      filter.levelId = levelId.trim()
    }

    // Gọi có levelId (dropdown) → trả về toàn bộ sản phẩm của level, không phân trang
    if (levelId && levelId.trim()) {
      const products = await Product.find(filter)
        .populate('levelId', 'name')
        .sort({ createdAt: -1 })
        .lean()
      return {
        success: true,
        data: products.map((product: any) => ({
          id: product._id.toString(),
          name: product.name,
          price: product.price,
          levelId: product.levelId?._id?.toString() || '',
          levelName: (product.levelId as any)?.name || '',
          image: product.image,
          createdAt: product.createdAt,
          updatedAt: product.updatedAt
        }))
      }
    }

    const page = Math.max(1, parseInt(query.page as string) || 1)
    const rawLimit = parseInt(query.limit as string) || 10
    const limit = Math.min(100, Math.max(5, Number.isNaN(rawLimit) ? 10 : rawLimit))
    const skip = (page - 1) * limit
    const total = await Product.countDocuments(filter)
    const totalPages = Math.ceil(total / limit)

    const products = await Product.find(filter)
      .populate('levelId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    const list = products.map((product: any) => ({
      id: product._id.toString(),
      name: product.name,
      price: product.price,
      levelId: product.levelId?._id?.toString() || '',
      levelName: (product.levelId as any)?.name || '',
      image: product.image,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt
    }))

    return {
      success: true,
      data: list,
      pagination: { page, limit, total, totalPages }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Get products error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi lấy danh sách sản phẩm'
    })
  }
})

