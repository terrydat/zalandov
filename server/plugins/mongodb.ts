export default defineNitroPlugin(async (nitroApp) => {
  const { connectMongoDB } = await import('../utils/mongodb')

  try {
    await connectMongoDB()

    // Xóa index email_1 cũ (nếu có) - schema User hiện không có trường email,
    // index này gây E11000 duplicate key khi nhiều user có email: null
    const { default: User } = await import('../models/User')
    await User.collection.dropIndex('email_1').catch(() => {})
  } catch (error) {
    console.error('Không thể kết nối MongoDB khi khởi động server:', error)
  }
})

