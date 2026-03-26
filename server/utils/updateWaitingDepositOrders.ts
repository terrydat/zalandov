import { Order, User } from '../models'
import mongoose from 'mongoose'

/**
 * Sau khi người dùng nạp tiền, kiểm tra và tự động duyệt các đơn hàng đang chờ
 * nếu số dư của họ không còn âm.
 * @param userId - ID của user
 */
export async function updateWaitingDepositOrders(userId: string | mongoose.Types.ObjectId) {
  try {
    const user = await User.findById(userId)

    // **LOGIC ĐÚNG:** Chỉ chạy khi người dùng tồn tại VÀ số dư của họ >= 0
    if (!user || user.balance < 0) {
      return { success: true, updatedCount: 0 }
    }

    // Tìm và cập nhật tất cả đơn hàng 'waiting_deposit' sang 'approved'
    const result = await Order.updateMany(
      { userId, status: 'waiting_deposit' },
      { $set: { status: 'approved', processedAt: new Date() } }
    )

    return {
      success: true,
      updatedCount: result.modifiedCount || 0,
    }
  } catch (error) {
    console.error('Error updating waiting deposit orders:', error)
    throw error
  }
}
