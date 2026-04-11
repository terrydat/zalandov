<template>
  <UserLayout>
    <div class="explore-container">
      <!-- Brand Logos Display Area -->
      <div class="brands-container">
        <div class="wavy-background"></div>
        
        <!-- Multiple rows of scrolling brands -->
        <div class="brands-row" v-for="(row, index) in brandRows" :key="index" :style="{ animationDelay: `${index * 0.5}s` }">
          <div class="brands-track">
            <template v-for="(item, idx) in row.items" :key="idx">
              <div class="brand-item">
                <div class="brand-logo">
                  <img :src="item.logo" :alt="''" class="brand-logo-img" @error="(e) => (e.target as HTMLImageElement).style.display = 'none'">
                </div>
              </div>
            </template>
            <template v-for="(item, idx) in row.items" :key="`dup-${idx}`">
              <div class="brand-item">
                <div class="brand-logo">
                  <img :src="item.logo" :alt="''" class="brand-logo-img" @error="(e) => (e.target as HTMLImageElement).style.display = 'none'">
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- Start Section -->
      <div class="start-section">
        <div class="start-content">
          <span class="start-text">Bắt đầu</span>
          <button class="play-button" :class="{ 'rotating': isRotating }" @click="handleStart">
            <svg class="hex-border" width="72" height="72" viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
              <polygon points="21.6,0 50.4,0 72,36 50.4,72 21.6,72 0,36" stroke="white" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
            </svg>
            <svg class="play-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 5L18 12L8 19V5Z" fill="white" stroke="white" stroke-width="1.5" stroke-linejoin="round"/>
              <circle cx="12" cy="12" r="11" stroke="white" stroke-width="1.5" opacity="0.3"/>
            </svg>
          </button>
          <span class="counter">({{ currentCount }} / {{ maxOrdersPerDay }})</span>
        </div>
      </div>

      <!-- Product Modal -->
      <div v-if="showProductModal" class="modal-overlay" @click="closeProductModal">
        <div class="modal-content" @click.stop>
          <button class="modal-close" @click="closeProductModal">×</button>
          <div v-if="selectedProduct" class="product-modal-content">
            <div class="product-image-container">
              <img 
                :src="selectedProduct.image" 
                :alt="selectedProduct.name"
                class="product-image-modal"
                @error="handleImageError"
              />
            </div>
            <div class="product-info">
              <h2 class="product-name">{{ selectedProduct.name }}</h2>
              <div class="product-details">
                <div class="detail-row">
                  <span class="detail-label">Giá sản phẩm:</span>
                  <span class="detail-value price">{{ formatCurrency(selectedProduct.price) }}</span>
                </div>
                <div class="detail-row detail-row-profit">
                  <div class="detail-label-wrap">
                    <span class="detail-label">Lợi nhuận:</span>
                    <span class="detail-value profit">{{ formatCurrency(selectedProduct.commission) }}</span>
                  </div>
                  <p class="profit-formula">
                    {{ formatCurrency(selectedProduct.price) }} × {{ selectedProduct.commissionRate }}% = {{ formatCurrency(selectedProduct.commission) }}
                  </p>
                </div>
              </div>
              <div class="modal-actions">
                <button 
                  @click="handleOrder" 
                  class="order-button"
                  :disabled="isOrdering"
                >
                  {{ isOrdering ? 'Đang gửi hàng...' : 'Gửi hàng' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </UserLayout>
</template>

<script setup lang="ts">
const toast = useToast()

const currentCount = ref(0)
const maxOrdersPerDay = ref(40)
const isLoading = ref(false)
const isRotating = ref(false)
const showProductModal = ref(false)
const selectedProduct = ref<any>(null)
const isOrdering = ref(false)

// Danh sách logo lấy từ API (ảnh trong public/images/brands hoặc public/images)
const brandLogos = ref<{ logo: string }[]>([])

const brandRows = computed(() => {
  const list = brandLogos.value
  if (!list.length) return []
  const rows: { items: { logo: string }[] }[] = []
  const itemsPerRow = 6
  const copies = 6
  for (let i = 0; i < 15; i++) {
    const startIndex = (i * itemsPerRow) % list.length
    const rowItems: { logo: string }[] = []
    for (let j = 0; j < itemsPerRow * copies; j++) {
      rowItems.push(list[(startIndex + j) % list.length])
    }
    rows.push({ items: rowItems })
  }
  return rows
})

// Load user level và số đơn trong ngày
const loadUserOrdersInfo = async () => {
  isLoading.value = true
  try {
    // Lấy thông tin user profile
    const profileResponse = await $fetch('/api/user/profile', {
      method: 'GET'
    })

    if (profileResponse.success && profileResponse.user) {
      const userBalance = profileResponse.user.balance || 0

      // Lấy tất cả VIP levels
      const vipLevelsResponse = await $fetch('/api/vip-levels', {
        method: 'GET'
      })

      if (vipLevelsResponse.success && vipLevelsResponse.data) {
        // Tìm VIP level phù hợp dựa trên balance
        const vipLevels = vipLevelsResponse.data.sort((a: any, b: any) => b.minAmount - a.minAmount)
        const currentVipLevel = vipLevels.find((level: any) => userBalance >= level.minAmount) || vipLevels[vipLevels.length - 1]

        if (currentVipLevel) {
          maxOrdersPerDay.value = currentVipLevel.maxOrdersPerDay || 40
        }
      }
    }

    // Đếm số đơn hàng đã approved trong ngày
    const ordersCountResponse = await $fetch('/api/user/orders/count', {
      method: 'GET',
      params: {
        status: 'approved'
      }
    })

    if (ordersCountResponse.success) {
      currentCount.value = ordersCountResponse.count || 0
    }
  } catch (error: any) {
    console.error('Lỗi khi load thông tin đơn hàng:', error)
    if (error.statusCode !== 401) {
      // Không hiển thị lỗi nếu chưa đăng nhập
    }
  } finally {
    isLoading.value = false
  }
}

const handleStart = async () => {
  // Handle start action
  if (currentCount.value >= maxOrdersPerDay.value) {
    toast.warning(`Bạn đã đạt giới hạn ${maxOrdersPerDay.value} đơn hàng trong ngày`)
    return
  }

  // Trigger rotation animation
  isRotating.value = true

  try {
    // Gọi API random sản phẩm
    const response = await $fetch('/api/products/random', {
      method: 'GET'
    })

    if (response.success && response.data) {
      selectedProduct.value = response.data
      showProductModal.value = true
    } else {
      toast.error('Không thể lấy sản phẩm ngẫu nhiên')
    }
  } catch (error: any) {
    console.error('Lỗi khi lấy sản phẩm:', error)
    if (error.statusCode === 400) {
      toast.error(error.data?.message || 'Không thể lấy sản phẩm ngẫu nhiên')
    } else if (error.statusCode === 404) {
      toast.error('Không có sản phẩm phù hợp với cấp độ của bạn')
    } else if (error.statusCode === 401) {
      toast.error('Vui lòng đăng nhập để tiếp tục')
    } else {
      toast.error('Có lỗi xảy ra, vui lòng thử lại')
    }
  } finally {
    setTimeout(() => {
      isRotating.value = false
    }, 600) // Animation duration
  }
}

const closeProductModal = () => {
  showProductModal.value = false
  selectedProduct.value = null
}

const handleOrder = async () => {
  if (!selectedProduct.value) return
  const orderId = selectedProduct.value.orderId
  if (!orderId) {
    toast.error('Thiếu thông tin đơn hàng, vui lòng thử lại từ bước Bắt đầu')
    return
  }

  isOrdering.value = true
  try {
    // Xác nhận đơn pending đã tạo ở bước random, không tạo đơn mới
    const response = await $fetch(`/api/user/orders/${orderId}/confirm`, {
      method: 'POST'
    })

    if (response.success) {
      const requiresTopUp = Boolean((response as any)?.data?.requiresTopUp)
      if (requiresTopUp) {
        toast.error((response as any)?.message || 'Số dư không đủ')
      } else {
        toast.success((response as any)?.message || 'Gửi hàng thành công!')
        closeProductModal()
      }
      // Reload lại số đơn trong ngày
      await loadUserOrdersInfo()
    }
  } catch (error: any) {
    console.error('Lỗi khi gửi hàng:', error)
    if (error.statusCode === 400) {
      toast.error(error.data?.message || 'Không thể gửi hàng')
    } else if (error.statusCode === 401) {
      toast.error('Vui lòng đăng nhập để tiếp tục')
    } else if (error.statusCode === 403) {
      toast.error(error.data?.message || 'Bạn không có quyền xác nhận đơn hàng này')
    } else {
      toast.error('Có lỗi xảy ra khi gửi hàng')
    }
  } finally {
    isOrdering.value = false
  }
}

const formatCurrency = (amount: number) => {
  // Format số với 2 chữ số thập phân và ký hiệu $
  return '$' + new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23ddd" width="200" height="200"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="18" dy="10.5" font-weight="bold" x="50%25" y="50%25" text-anchor="middle"%3EẢnh lỗi%3C/text%3E%3C/svg%3E'
}

const loadBrandLogos = async () => {
  try {
    const res = await $fetch<{ success: boolean; logos: string[] }>('/api/brand-logos')
    if (res?.success && res.logos?.length) brandLogos.value = res.logos.map((logo) => ({ logo }))
  } catch (_) {
    brandLogos.value = []
  }
}

onMounted(() => {
  loadUserOrdersInfo()
  loadBrandLogos()
})
</script>

<style scoped>
.explore-container {
  min-height: 100vh;
  /* background: #1a1a1a; */
  display: flex;
  flex-direction: column;
  position: relative;
  padding-bottom: 180px;
}

/* Brands Container */
.brands-container {
  flex: 1;
  position: relative;
  overflow: hidden;
  padding: 1rem 0;
}

.wavy-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    repeating-linear-gradient(
      90deg,
      transparent 0px,
      transparent 49px,
      rgba(144, 202, 249, 0.15) 50px,
      rgba(144, 202, 249, 0.15) 51px,
      transparent 52px,
      transparent 99px
    ),
    repeating-linear-gradient(
      90deg,
      transparent 0px,
      transparent 149px,
      rgba(100, 181, 246, 0.1) 150px,
      rgba(100, 181, 246, 0.1) 151px,
      transparent 152px,
      transparent 199px
    );
  background-size: 100px 100%, 200px 100%;
  animation: wave-shift 20s linear infinite;
  pointer-events: none;
  z-index: 0;
  opacity: 0.6;
}

@keyframes wave-shift {
  0% {
    background-position: 0 0, 0 0;
  }
  100% {
    background-position: 100px 0, 200px 0;
  }
}

.brands-row {
  position: relative;
  margin-bottom: 0.5rem;
  overflow: hidden;
  height: 96px;
  display: flex;
  align-items: center;
}

.brands-track {
  display: flex;
  align-items: center;
  gap: 0;
  animation: scroll-horizontal 55s linear infinite;
  white-space: nowrap;
  will-change: transform;
}

.brands-row:nth-child(even) .brands-track {
  animation-direction: reverse;
  animation-duration: 60s;
}

.brands-row:nth-child(3) .brands-track {
  animation-duration: 70s;
}

.brands-row:nth-child(4) .brands-track {
  animation-duration: 48s;
}

.brands-row:nth-child(5) .brands-track {
  animation-duration: 58s;
  animation-direction: reverse;
}

.brands-row:nth-child(6) .brands-track {
  animation-duration: 65s;
}

.brands-row:nth-child(7) .brands-track {
  animation-duration: 52s;
  animation-direction: reverse;
}
.brands-row:nth-child(8) .brands-track {
  animation-duration: 62s;
}
.brands-row:nth-child(9) .brands-track {
  animation-duration: 55s;
  animation-direction: reverse;
}
.brands-row:nth-child(10) .brands-track {
  animation-duration: 68s;
}
.brands-row:nth-child(11) .brands-track {
  animation-duration: 50s;
  animation-direction: reverse;
}
.brands-row:nth-child(12) .brands-track {
  animation-duration: 64s;
}
.brands-row:nth-child(13) .brands-track {
  animation-duration: 54s;
  animation-direction: reverse;
}
.brands-row:nth-child(14) .brands-track {
  animation-duration: 72s;
}
.brands-row:nth-child(15) .brands-track {
  animation-duration: 56s;
  animation-direction: reverse;
}

.brand-item {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.brand-logo {
  position: relative;
  color: white;
  font-size: 1rem;
  font-weight: 600;
  opacity: 0.9;
  padding: 0;
  white-space: nowrap;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  transition: opacity 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  min-height: 74px;
}

.brand-logo-img {
  max-height: 74px;
  max-width: 280px;
  width: auto;
  height: auto;
  object-fit: contain;
  filter: brightness(0) invert(1);
}

.brand-logo:hover {
  opacity: 1;
}

@keyframes scroll-horizontal {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-50%);
  }
}

/* Start Section */
.start-section {
  background: #00796B;
  padding: 1rem 0;
  position: fixed;
  bottom: 100px;
  left: 0;
  right: 0;
  z-index: 90;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  max-width: 500px;
  margin: 0 auto;
  overflow: visible;
}

.start-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0 1rem;
}

.start-text {
  color: white;
  font-size: 1.2rem;
  font-weight: 600;
}

.play-button {
  width: 100px;
  height: 100px;
  background: transparent;
  border: none;
  outline: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  padding: 0;
  margin: -28px 0 -28px 0;
  overflow: visible;
  flex-shrink: 0;
}

.play-icon {
  position: relative;
  z-index: 1;
  width: 30px;
  height: 30px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
  transition: all 0.3s ease;
}

.play-button:hover .play-icon {
  filter: drop-shadow(0 4px 8px rgba(255, 255, 255, 0.4));
  transform: scale(1.1);
}

.hex-border {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(0deg);
  transition: all 0.3s ease;
  z-index: 0;
  opacity: 1;
  pointer-events: none;
  width: 100px;
  height: 100px;
}

.play-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0);
  clip-path: polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%);
  transition: all 0.3s ease;
  z-index: -1;
}

.play-button:hover:not(.rotating) {
  transform: scale(1.08);
}

.play-button:hover::before {
  background: rgba(255, 255, 255, 0.15);
}

.play-button:hover .hex-border {
  transform: translate(-50%, -50%) rotate(180deg);
  opacity: 1;
}

.play-button:active:not(.rotating) {
  transform: scale(0.95);
}

.play-button.rotating {
  animation: rotate-button 0.6s ease-in-out;
}

.play-button.rotating .hex-border {
  animation: rotate-hex 0.6s ease-in-out;
}

@keyframes rotate-button {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

@keyframes rotate-hex {
  0% {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  100% {
    transform: translate(-50%, -50%) rotate(360deg);
  }
}

.counter {
  color: white;
  font-size: 1rem;
  font-weight: 500;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: #1a1a1a;
  border-radius: 1rem;
  padding: 2rem;
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  font-size: 1.5rem;
  line-height: 1;
  transition: all 0.2s;
  z-index: 1;
}

.modal-close:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

.product-modal-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.product-image-container {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 0.75rem;
  padding: 1rem;
  min-height: 200px;
}

.product-image-modal {
  max-width: 100%;
  max-height: 300px;
  border-radius: 0.5rem;
  object-fit: contain;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.product-name {
  color: white;
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
  text-align: center;
}

.product-details {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 0.5rem;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.detail-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
}

.detail-value {
  color: white;
  font-size: 1rem;
  font-weight: 600;
}

.detail-value.price {
  color: #4caf50;
  font-size: 1.2rem;
  font-weight: 700;
}

.detail-value.profit {
  color: #ff9800;
  font-size: 1.1rem;
  font-weight: 700;
}

.detail-row-profit {
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
}

.detail-row-profit .detail-label-wrap {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  width: 100%;
}

.profit-formula {
  margin: 0;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.55);
  line-height: 1.35;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
}

.order-button {
  flex: 1;
  padding: 1rem 2rem;
  background: #00796B;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.order-button:hover:not(:disabled) {
  background: #2a7a5a;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(26, 90, 58, 0.4);
}

.order-button:active:not(:disabled) {
  transform: translateY(0);
}

.order-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 768px) {
  .modal-content {
    padding: 1.5rem;
    margin: 1rem;
  }

  .product-name {
    font-size: 1.25rem;
  }

  .detail-value.price {
    font-size: 1.1rem;
  }

  .detail-value.profit {
    font-size: 1rem;
  }

  .profit-formula {
    font-size: 0.7rem;
  }
}
</style>

