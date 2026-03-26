import { User, ReferralCode, VipLevel } from '../../models'
import { hashPassword, generateReferralCode } from '../../utils/auth'
import { connectMongoDB } from '../../utils/mongodb'

export default defineEventHandler(async (event) => {
  // Chỉ chấp nhận POST request
  if (getMethod(event) !== 'POST') {
    throw createError({
      statusCode: 405,
      message: 'Method not allowed'
    })
  }

  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Lấy dữ liệu từ body
    const body = await readBody(event)
    const { username, password, referralCode } = body

    // Validation
    if (!username || !password || !referralCode) {
      throw createError({
        statusCode: 400,
        message: 'Vui lòng điền đầy đủ thông tin'
      })
    }

    // Kiểm tra họ tên đầy đủ (ít nhất 2 từ, ví dụ: Nguyễn Văn A)
    const usernameTrim = (username as string).trim()
    const nameParts = usernameTrim.split(/\s+/).filter(Boolean)
    if (nameParts.length < 2) {
      throw createError({
        statusCode: 400,
        message: 'Vui lòng nhập đầy đủ họ và tên (ví dụ: Nguyễn Văn A)'
      })
    }
    if (usernameTrim.length < 3) {
      throw createError({
        statusCode: 400,
        message: 'Họ tên quá ngắn'
      })
    }

    // Kiểm tra độ dài mật khẩu
    if (password.length < 6) {
      throw createError({
        statusCode: 400,
        message: 'Mật khẩu phải có ít nhất 6 ký tự'
      })
    }

    // Kiểm tra username đã tồn tại chưa (không phân biệt hoa thường)
    const existingUser = await User.findOne({ username: new RegExp(`^${usernameTrim.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') })
    if (existingUser) {
      throw createError({
        statusCode: 409,
        message: 'Họ tên này đã được sử dụng'
      })
    }

    // Kiểm tra mã giới thiệu có tồn tại và hợp lệ không
    const referralCodeUpper = referralCode.trim().toUpperCase()
    const validReferralCode = await ReferralCode.findOne({ 
      code: referralCodeUpper 
    })

    if (!validReferralCode) {
      throw createError({
        statusCode: 400,
        message: 'Mã giới thiệu không tồn tại'
      })
    }

    // Kiểm tra mã giới thiệu có đang active không
    if (!validReferralCode.isActive) {
      throw createError({
        statusCode: 400,
        message: 'Mã giới thiệu đã bị vô hiệu hóa'
      })
    }

    // Kiểm tra giới hạn sử dụng
    if (validReferralCode.usageLimit && validReferralCode.usedCount >= validReferralCode.usageLimit) {
      throw createError({
        statusCode: 400,
        message: 'Mã giới thiệu đã hết lượt sử dụng'
      })
    }

    // Lưu mật khẩu plaintext
    const plainPassword = await hashPassword(password)

    // Tạo mã mời ngẫu nhiên cho user mới
    const userReferralCode = await generateReferralCode()

    // Lấy cấp VIP mặc định (cấp có order nhỏ nhất - thường là cấp 1)
    const defaultVipLevel = await VipLevel.findOne().sort({ order: 1 })

    // Tạo user mới (lưu username đúng chữ hoa/thường như user nhập)
    const newUser = new User({
      username: usernameTrim,
      password: plainPassword,
      referralCode: userReferralCode, // Mã giới thiệu của user này được tạo tự động
      referredBy: referralCodeUpper, // Lưu mã giới thiệu đã sử dụng
      level: defaultVipLevel?._id ?? undefined // ObjectId tham chiếu VipLevel, hoặc null nếu chưa có cấp VIP nào
    })

    await newUser.save()

    // Tăng số lần sử dụng mã giới thiệu
    validReferralCode.usedCount += 1
    await validReferralCode.save()

    // Trả về thông tin user (không trả về password)
    return {
      success: true,
      message: 'Đăng ký thành công',
      user: {
        id: newUser._id.toString(),
        username: newUser.username,
        referralCode: newUser.referralCode,
        createdAt: newUser.createdAt
      }
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Lỗi khác
    console.error('Register error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi đăng ký'
    })
  }
})

