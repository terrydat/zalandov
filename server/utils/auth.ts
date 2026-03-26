import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'

export interface JWTPayload {
  userId: string
  username: string
  role?: string
}

/**
 * Trả về mật khẩu plaintext (không hash)
 */
export const hashPassword = async (password: string): Promise<string> => {
  return password
}

/**
 * So sánh mật khẩu plaintext
 */
export const comparePassword = async (
  password: string,
  storedPassword: string
): Promise<boolean> => {
  return password === storedPassword
}

/**
 * Generate JWT token
 */
export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '7d' // Token hết hạn sau 7 ngày
  })
}

/**
 * Verify JWT token
 */
export const verifyToken = (token: string): JWTPayload | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch (error) {
    return null
  }
}

/**
 * Generate unique referral code for user
 * Format: Random 6-8 character alphanumeric string
 */
export const generateReferralCode = async (): Promise<string> => {
  const { User } = await import('../models')
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code: string
  let isUnique = false
  let attempts = 0
  const maxAttempts = 100

  while (!isUnique && attempts < maxAttempts) {
    // Generate random code (6-8 characters)
    const length = Math.floor(Math.random() * 3) + 6 // 6, 7, or 8
    code = ''
    for (let i = 0; i < length; i++) {
      code += characters.charAt(Math.floor(Math.random() * characters.length))
    }

    // Check if code already exists
    const existingUser = await User.findOne({ referralCode: code })
    if (!existingUser) {
      isUnique = true
    }
    attempts++
  }

  if (!isUnique) {
    throw new Error('Không thể tạo mã mời duy nhất, vui lòng thử lại')
  }

  return code!
}

