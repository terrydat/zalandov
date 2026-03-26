import { connectMongoDB } from '../../../utils/mongodb'
import { authenticateUser } from '../../../utils/middleware'
import { getUploadConfig } from '../../../utils/uploadPath'
import { User } from '../../../models'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { existsSync, mkdirSync, unlinkSync } from 'fs'

export default defineEventHandler(async (event) => {
  // Chỉ chấp nhận POST request
  if (getMethod(event) !== 'POST') {
    throw createError({
      statusCode: 405,
      message: 'Method not allowed'
    })
  }

  try {
    // Xác thực người dùng
    const authUser = await authenticateUser(event)

    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Đọc multipart form data
    const formData = await readMultipartFormData(event)
    
    if (!formData || formData.length === 0) {
      throw createError({
        statusCode: 400,
        message: 'Không có file được upload'
      })
    }

    // Lấy file đầu tiên
    const file = formData.find(item => item.name === 'avatar' && item.filename)
    
    if (!file) {
      throw createError({
        statusCode: 400,
        message: 'Vui lòng chọn file ảnh'
      })
    }

    // Kiểm tra định dạng file
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    if (file.type && !allowedTypes.includes(file.type)) {
      throw createError({
        statusCode: 400,
        message: 'Chỉ chấp nhận file ảnh (JPEG, PNG, GIF, WebP)'
      })
    }

    // Kiểm tra kích thước file (tối đa 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.data.length > maxSize) {
      throw createError({
        statusCode: 400,
        message: 'File ảnh quá lớn. Kích thước tối đa là 5MB'
      })
    }

    // Tạo tên file unique
    const timestamp = Date.now()
    const randomStr = Math.random().toString(36).substring(2, 15)
    const fileExtension = file.filename?.split('.').pop() || 'jpg'
    const fileName = `avatar-${authUser.userId}-${timestamp}-${randomStr}.${fileExtension}`

    const { baseDir, urlPrefix } = getUploadConfig()
    const avatarsDir = join(baseDir, 'images', 'avatars')

    if (!existsSync(avatarsDir)) {
      mkdirSync(avatarsDir, { recursive: true })
    }

    const filePath = join(avatarsDir, fileName)

    const user = await User.findById(authUser.userId)
    if (user && user.avatar) {
      try {
        const relativePath = user.avatar.replace(/^\//, '').replace(/^uploads\//, '')
        const oldAvatarPath = join(baseDir, relativePath)
        if (existsSync(oldAvatarPath)) {
          unlinkSync(oldAvatarPath)
        }
      } catch (error) {
        console.error('Lỗi khi xóa avatar cũ:', error)
      }
    }

    await writeFile(filePath, file.data)

    const imageUrl = urlPrefix
      ? `${urlPrefix}/images/avatars/${fileName}`
      : `/images/avatars/${fileName}`
    if (user) {
      user.avatar = imageUrl
      await user.save()
    }

    // Trả về URL
    return {
      success: true,
      message: 'Cập nhật avatar thành công',
      data: {
        url: imageUrl,
        filename: fileName
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }

    console.error('Upload avatar error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi upload avatar'
    })
  }
})

