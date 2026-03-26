import { CheckIn } from '../models'
import { authenticateUser } from '../utils/middleware'
import { connectMongoDB } from '../utils/mongodb'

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

    // Xác thực người dùng
    const user = await authenticateUser(event)

    // Lấy dữ liệu từ body
    const body = await readBody(event)
    const { day } = body

    // Validation
    if (!day || typeof day !== 'number') {
      throw createError({
        statusCode: 400,
        message: 'Ngày điểm danh là bắt buộc và phải là số'
      })
    }

    if (day < 1 || day > 7) {
      throw createError({
        statusCode: 400,
        message: 'Ngày điểm danh phải từ 1 đến 7'
      })
    }

    // Kiểm tra xem đã điểm danh hôm nay chưa (theo ngày thực tế)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayCheckIn = await CheckIn.findOne({
      userId: user.userId,
      checkInDate: {
        $gte: today,
        $lt: tomorrow
      }
    })

    if (todayCheckIn) {
      throw createError({
        statusCode: 400,
        message: 'Bạn đã điểm danh hôm nay rồi. Vui lòng đợi đến ngày mai!'
      })
    }

    // Kiểm tra xem ngày (1-7) đã được điểm danh chưa
    const existingCheckIn = await CheckIn.findOne({
      userId: user.userId,
      day: day
    })

    if (existingCheckIn) {
      throw createError({
        statusCode: 400,
        message: `Ngày ${day} đã được điểm danh rồi`
      })
    }

    // Lấy tất cả các điểm danh của user
    const allCheckIns = await CheckIn.find({ userId: user.userId })
      .sort({ cycle: 1, day: 1 })
      .lean()

    const maxCycle = allCheckIns.length > 0
      ? Math.max(...allCheckIns.map(ci => (ci as any).cycle ?? 1))
      : 0

    const currentCycleCheckIns = allCheckIns.filter(
      ci => ((ci as any).cycle ?? 1) === maxCycle
    )
    const currentCycleDays = currentCycleCheckIns.map(ci => ci.day)
    const maxDayInCycle = currentCycleDays.length > 0 ? Math.max(...currentCycleDays) : 0

    // Xác định chu kỳ và ngày được phép điểm danh
    let targetCycle: number
    let allowedDay: number

    if (maxCycle === 0) {
      // Chưa có điểm danh nào → chu kỳ 1, chỉ được điểm danh ngày 1
      targetCycle = 1
      allowedDay = 1
    } else if (currentCycleCheckIns.length === 7) {
      // Đã xong 7 ngày chu kỳ hiện tại → chu kỳ mới, chỉ được điểm danh ngày 1
      targetCycle = maxCycle + 1
      allowedDay = 1
    } else {
      // Đang trong chu kỳ → phải điểm danh liên tục
      targetCycle = maxCycle
      allowedDay = maxDayInCycle + 1
    }

    if (day !== allowedDay) {
      throw createError({
        statusCode: 400,
        message: allowedDay === 1 && currentCycleCheckIns.length === 7
          ? 'Chu kỳ mới: vui lòng điểm danh ngày 1!'
          : `Bạn cần điểm danh ngày ${allowedDay} trước!`
      })
    }

    const streak = day

    // Tạo điểm danh mới (có cycle)
    const checkIn = await CheckIn.create({
      userId: user.userId,
      cycle: targetCycle,
      day: day,
      checkInDate: new Date(),
      streak: streak
    })

    // Kiểm tra và trả về phần thưởng nếu có
    let reward = null
    if (day === 3) {
      reward = {
        day: 3,
        message: '🎉 Chúc mừng! Bạn đã điểm danh 3 ngày liên tục!',
        rewards: [
          'Tiền thưởng điểm danh USD 10'
        ]
      }
    } else if (day === 7) {
      reward = {
        day: 7,
        message: '🎉🎉 Chúc mừng! Bạn đã điểm danh 7 ngày liên tục!',
        rewards: [
          'Người dùng cao cấp 1 ngày',
          'Tiền thưởng điểm danh USD 30'
        ]
      }
    }

    return {
      success: true,
      message: `Điểm danh ngày ${day} thành công!`,
      checkIn: {
        day: checkIn.day,
        checkInDate: checkIn.checkInDate,
        streak: checkIn.streak
      },
      reward,
      currentStreak: streak
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Xử lý lỗi khác
    throw createError({
      statusCode: 500,
      message: error.message || 'Lỗi khi điểm danh'
    })
  }
})

