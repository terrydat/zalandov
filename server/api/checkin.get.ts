import { CheckIn } from '../models'
import { authenticateUser } from '../utils/middleware'
import { connectMongoDB } from '../utils/mongodb'

export default defineEventHandler(async (event) => {
  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Xác thực người dùng
    const user = await authenticateUser(event)

    // Lấy tất cả các điểm danh của user
    const checkIns = await CheckIn.find({ userId: user.userId })
      .sort({ cycle: 1, day: 1 })
      .lean()

    // Chu kỳ hiện tại = chu kỳ lớn nhất (tương thích dữ liệu cũ: không có cycle thì coi là 1)
    const maxCycle = checkIns.length > 0
      ? Math.max(...checkIns.map(c => (c as any).cycle ?? 1))
      : 0

    // Các bản ghi thuộc chu kỳ hiện tại
    const currentCycleCheckIns = checkIns.filter(
      c => ((c as any).cycle ?? 1) === maxCycle
    ).sort((a, b) => a.day - b.day)

    // Nếu đã đủ 7 ngày trong chu kỳ → reset: trả về rỗng để user có thể điểm danh chu kỳ mới (từ ngày 1)
    const checkedDays = currentCycleCheckIns.length === 7
      ? []
      : currentCycleCheckIns.map(c => c.day)

    const currentStreak = currentCycleCheckIns.length === 7 ? 0 : currentCycleCheckIns.length

    // Kiểm tra xem đã điểm danh hôm nay chưa
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayCheckIn = checkIns.find(checkIn => {
      const checkInDate = new Date(checkIn.checkInDate)
      checkInDate.setHours(0, 0, 0, 0)
      return checkInDate.getTime() === today.getTime()
    })

    const hasCheckedInToday = !!todayCheckIn

    return {
      success: true,
      checkedDays,
      currentStreak,
      hasCheckedInToday,
      checkIns: checkIns.map(checkIn => ({
        day: checkIn.day,
        checkInDate: checkIn.checkInDate,
        streak: checkIn.streak
      }))
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Xử lý lỗi khác
    throw createError({
      statusCode: 500,
      message: error.message || 'Lỗi khi lấy dữ liệu điểm danh'
    })
  }
})

