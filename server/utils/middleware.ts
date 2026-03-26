import { verifyToken } from './auth'
import type { H3Event } from 'h3'

/**
 * Middleware để xác thực người dùng
 */
export const authenticateUser = async (event: H3Event) => {
  // Ưu tiên đọc từ Authorization header, sau đó mới từ cookie
  const authHeader = getHeader(event, 'authorization')
  const token = authHeader?.replace('Bearer ', '') || getCookie(event, 'auth-token')

  if (!token) {
    throw createError({
      statusCode: 401,
      message: 'Chưa đăng nhập'
    })
  }

  const payload = verifyToken(token)
  if (!payload) {
    throw createError({
      statusCode: 401,
      message: 'Token không hợp lệ hoặc đã hết hạn'
    })
  }

  return payload
}

/**
 * Middleware để kiểm tra quyền admin
 */
export const requireAdmin = async (event: H3Event) => {
  const user = await authenticateUser(event)
  
  if (user.role !== 'admin') {
    throw createError({
      statusCode: 403,
      message: 'Không có quyền truy cập'
    })
  }

  return user
}

