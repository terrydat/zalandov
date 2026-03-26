import mongoose from 'mongoose'

let isConnected = false

export const connectMongoDB = async () => {
  if (isConnected) {
    console.log('MongoDB đã được kết nối')
    return
  }

  try {
    // Dùng runtimeConfig để hoạt động khi build production (env set lúc chạy server)
    const config = useRuntimeConfig()
    const mongoURI = config.mongodbUri || process.env.MONGODB_URI

    if (!mongoURI) {
      throw new Error(
        'MONGODB_URI không được định nghĩa. Khi chạy production, hãy set biến môi trường NUXT_MONGODB_URI hoặc MONGODB_URI.'
      )
    }

    await mongoose.connect(mongoURI)
    isConnected = true
    console.log('✅ Kết nối MongoDB thành công')
  } catch (error) {
    console.error('❌ Lỗi kết nối MongoDB:', error)
    throw error
  }
}

export const disconnectMongoDB = async () => {
  if (isConnected) {
    await mongoose.disconnect()
    isConnected = false
    console.log('MongoDB đã ngắt kết nối')
  }
}

// Xử lý kết nối lại khi mất kết nối
mongoose.connection.on('disconnected', () => {
  console.log('⚠️ MongoDB đã ngắt kết nối')
  isConnected = false
})

mongoose.connection.on('error', (error) => {
  console.error('❌ Lỗi MongoDB:', error)
  isConnected = false
})

