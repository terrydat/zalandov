import { Product, VipLevel, User, Order, RewardOrderConfig } from '../../models'
import { connectMongoDB } from '../../utils/mongodb'
import { authenticateUser } from '../../utils/middleware'

export default defineEventHandler(async (event) => {
  try {
    // Đảm bảo MongoDB đã kết nối
    await connectMongoDB()

    // Xác thực người dùng
    const authUser = await authenticateUser(event)

    // Lấy thông tin user từ database
    const user = await User.findById(authUser.userId).lean()
    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy người dùng'
      })
    }

    // Kiểm tra user có bị chặn random không (vẫn xem được lịch sử đơn hàng)
    if ((user as any).isBlockedOrderSearch) {
      throw createError({
        statusCode: 403,
        message: 'Bạn đã bị chặn random đơn hàng'
      })
    }

    // Lấy VIP level của user dựa trên balance
    const vipLevels = await VipLevel.find().sort({ minAmount: 1 }).lean()
    let currentVipLevel = null
    
    // Tìm VIP level phù hợp dựa trên balance
    for (let i = vipLevels.length - 1; i >= 0; i--) {
      if (user.balance >= vipLevels[i].minAmount) {
        currentVipLevel = vipLevels[i]
        break
      }
    }

    // Nếu không tìm thấy level, dùng level thấp nhất
    if (!currentVipLevel && vipLevels.length > 0) {
      currentVipLevel = vipLevels[0]
    }

    if (!currentVipLevel) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy cấp độ VIP'
      })
    }

    // Lấy tất cả sản phẩm có cùng level với user
    const products = await Product.find({ levelId: currentVipLevel._id }).lean()

    if (products.length === 0) {
      throw createError({
        statusCode: 404,
        message: 'Không có sản phẩm phù hợp với cấp độ của bạn'
      })
    }

    // kiểm tra số đơn trong ngày
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const todayOrdersCount = await Order.countDocuments({
      userId: user._id,
      status: 'approved',
      createdAt: {
        $gte: today,
        $lt: tomorrow
      }
    })
    if (todayOrdersCount >= (currentVipLevel.maxOrdersPerDay || 40)) {
      throw createError({
        statusCode: 400,
        message: `Bạn đã đạt giới hạn ${currentVipLevel.maxOrdersPerDay || 40} đơn hàng trong ngày`
      })
    }


    // kiểm tra có đơn nào đang chờ không
    const pendingOrder = await Order.findOne({
      userId: user._id,
      status: 'pending'
    })
    if (pendingOrder) {
      throw createError({
        statusCode: 400,
        message: 'Bạn đã có đơn hàng đang chờ'
      })
    }

    const nextOrderNumberInDay = todayOrdersCount + 1

    // Hàm tính lợi nhuận: commission luôn là % giá đơn
    const calcCommissionAmount = (productPrice: number, level: any) => {
      const comm = level?.commission ?? 0
      return Math.round((productPrice * comm / 100) * 100) / 100
    }

    // Kiểm tra đơn hàng thưởng: nếu admin cài đơn thứ N trong ngày (vd 21), và lần random này là đơn thứ N thì dùng sản phẩm thưởng
    const rewardConfig = await RewardOrderConfig.findOne({
      userId: user._id,
      orderNumberInDay: nextOrderNumberInDay
    }).populate('productId').lean()
    let selectedProduct: any = null
    let levelForCommission: any = currentVipLevel

    if (rewardConfig && (rewardConfig as any).productId) {
      const rewardProduct = (rewardConfig as any).productId
      const rewardLevel = await VipLevel.findById(rewardProduct.levelId).lean()
      selectedProduct = rewardProduct
      levelForCommission = rewardLevel ?? currentVipLevel
    }

    if (!selectedProduct) {
      // Random một sản phẩm
      const randomIndex = Math.floor(Math.random() * products.length)
      selectedProduct = products[randomIndex]
    }

    const productPrice = selectedProduct.price ?? 0
    // Lấy level từ DB theo ID để có commission (%) mới nhất
    const levelIdForCommission = selectedProduct.levelId?._id || selectedProduct.levelId || currentVipLevel._id
    const levelForCommissionDoc = await VipLevel.findById(levelIdForCommission).lean()
    const levelForCalc = levelForCommissionDoc || levelForCommission
    const commissionAmount = calcCommissionAmount(productPrice, levelForCalc)

    // Populate level để lấy thông tin đầy đủ (nếu chưa có từ reward)
    const level = await VipLevel.findById(selectedProduct.levelId || currentVipLevel._id).lean()

    // Khi đơn ở trạng thái pending, số dư phải là x - y.
    await User.findByIdAndUpdate(user._id, {
      $inc: { balance: -productPrice }
    })

    // Tạo đơn hàng với trạng thái "pending" (đang chờ)
    const order = await Order.create({
      userId: user._id,
      productId: selectedProduct._id,
      productName: selectedProduct.name,
      productPrice: productPrice,
      commission: commissionAmount,
      status: 'pending'
    })

    const levelCommissionValue = (levelForCalc as any)?.commission ?? 0

    return {
      success: true,
      data: {
        id: selectedProduct._id.toString(),
        name: selectedProduct.name,
        price: selectedProduct.price,
        image: selectedProduct.image,
        levelId: (selectedProduct.levelId?._id || selectedProduct.levelId || currentVipLevel._id).toString(),
        levelName: level?.name || '',
        commission: commissionAmount,
        commissionRate: levelCommissionValue,
        createdAt: selectedProduct.createdAt,
        updatedAt: selectedProduct.updatedAt,
        orderId: (order as any)._id.toString()
      }
    }
  } catch (error: any) {
    // Nếu là error từ createError thì throw lại
    if (error.statusCode) {
      throw error
    }

    // Xử lý lỗi khác
    console.error('Get random product error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi lấy sản phẩm ngẫu nhiên'
    })
  }
})

