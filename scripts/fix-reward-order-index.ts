/**
 * Script xóa index unique sai trên userId trong collection rewardorderconfigs.
 * Chỉ cần chạy 1 lần: npx tsx scripts/fix-reward-order-index.ts
 */
import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

const COLLECTION = 'rewardorderconfigs'
const BAD_INDEX = 'userId_1'

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.error('Thiếu MONGODB_URI trong .env')
    process.exit(1)
  }

  await mongoose.connect(uri)
  const col = mongoose.connection.collection(COLLECTION)
  const indexes = await col.indexes()

  const hasBad = indexes.some((idx) => idx.name === BAD_INDEX)
  if (!hasBad) {
    console.log('Không có index userId_1 (đã xóa trước đó hoặc chưa từng có). Thoát.')
    await mongoose.disconnect()
    process.exit(0)
  }

  await col.dropIndex(BAD_INDEX)
  console.log('Đã xóa index userId_1. Giờ mỗi user có thể có nhiều cấu hình đơn thưởng (theo orderNumberInDay).')
  await mongoose.disconnect()
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
