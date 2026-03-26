import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'
import { getUploadConfig } from '../../../utils/uploadPath'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { existsSync, mkdirSync } from 'fs'

export default defineEventHandler(async (event) => {
  if (getMethod(event) !== 'POST') {
    throw createError({ statusCode: 405, message: 'Method not allowed' })
  }
  try {
    await requireAdmin(event)
    await connectMongoDB()

    const formData = await readMultipartFormData(event)
    if (!formData?.length) {
      throw createError({ statusCode: 400, message: 'Không có file được upload' })
    }

    const file = formData.find(item => item.name === 'image' && item.filename)
    if (!file) {
      throw createError({ statusCode: 400, message: 'Vui lòng chọn file ảnh' })
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    if (file.type && !allowedTypes.includes(file.type)) {
      throw createError({ statusCode: 400, message: 'Chỉ chấp nhận file ảnh (JPEG, PNG, GIF, WebP)' })
    }

    const maxSize = 5 * 1024 * 1024
    if (file.data.length > maxSize) {
      throw createError({ statusCode: 400, message: 'File tối đa 5MB' })
    }

    const ext = file.filename?.split('.').pop() || 'jpg'
    const fileName = `support-${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`
    const { baseDir, urlPrefix } = getUploadConfig()
    const dir = join(baseDir, 'images', 'support')
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
    await writeFile(join(dir, fileName), file.data)

    const imageUrl = urlPrefix ? `${urlPrefix}/images/support/${fileName}` : `/images/support/${fileName}`
    return { success: true, data: { imageUrl, filename: fileName } }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message || 'Lỗi upload' })
  }
})
