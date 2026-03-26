<template>
  <UserLayout hide-header>
    <div class="orders-container">
      <!-- Header with Back Button and Logo -->
      <div class="orders-header">
        <button class="back-button" @click="goBack">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </button>
        <div class="header-logo">
          <img src="~/assets/images/logo.png" alt="logo" class="logo-icon">
        </div>
      </div>

      <!-- Filter Tabs -->
      <div class="filter-tabs">
        <button 
          v-for="filter in filters" 
          :key="filter.value"
          :class="['filter-tab', { active: activeFilter === filter.value }]"
          @click="setFilter(filter.value)"
        >
          {{ filter.label }}
        </button>
      </div>

      <!-- Main Content Area -->
      <div class="orders-content">
        <div v-if="loading" class="loading-container">
          <div class="spinner"></div>
          <span>Đang tải...</span>
        </div>

        <div v-else-if="orders.length === 0" class="empty-container">
          <p>Chưa có đơn hàng nào</p>
        </div>

        <div v-else class="orders-list">
          <div 
            v-for="(order, index) in orders" 
            :key="order.id" 
            class="order-card"
          >
            <!-- Product and Status -->
            <div class="order-details">
              <div class="product-image-wrapper">
                <img 
                  :src="order.productImage || '/images/default-product.jpg'" 
                  :alt="order.productName"
                  class="product-image"
                  @error="handleImageError"
                />
              </div>
              <div class="product-info">
                <h3 class="product-name">{{ order.productName || 'Sản phẩm' }}</h3>
                <span class="order-timestamp">{{ formatDateTime(order.createdAt) }}</span>
              </div>
              <div class="order-status-section">
                <div class="status-profit-row">
                  <div class="status-row-top">
                    <button class="status-button" :class="order.status">
                      {{ getStatusText(order.status) }}
                    </button>
                    <button
                      v-if="isPendingOrder(order)"
                      type="button"
                      class="btn-confirm-order"
                      :disabled="confirmingId === order.id"
                      @click="onConfirmOrder(order)"
                    >
                      {{ confirmingId === order.id ? 'Đang xử lý...' : 'Gửi hàng ngay' }}
                    </button>
                  </div>
                  <div class="order-amount-profit">
                    <span class="order-amount-label">Đơn hàng: <span class="order-amount-value">{{ formatCurrency(toNumber(order.productPrice)) }}</span></span>
                    <span
                      v-if="order.status === 'approved' && toNumber(order.commission) > 0"
                      class="profit-badge"
                      :title="'Lợi nhuận đã cộng vào số dư: +' + formatCurrency(toNumber(order.commission))"
                    >
                      Lợi nhuận: +{{ formatCurrency(toNumber(order.commission)) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </UserLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from '~/composables/useToast'

const toast = useToast()
const router = useRouter()
const orders = ref<any[]>([])
const loading = ref(true)
const activeFilter = ref<string>('')
const confirmingId = ref<string | null>(null)

const filters = [
  { label: 'Tất cả', value: '' },
  { label: 'Chờ nạp tiền', value: 'waiting_deposit' },
  { label: 'Hoàn thành', value: 'approved' },
  { label: 'Từ chối', value: 'rejected' }
]

const goBack = () => {
  router.back()
}

const setFilter = (value: string) => {
  activeFilter.value = value
  fetchOrders()
}

const fetchOrders = async () => {
  loading.value = true
  try {
    const params: any = {
      limit: 50
    }
    if (activeFilter.value) {
      params.status = activeFilter.value
    }

    const ordersResponse = await $fetch('/api/user/orders', { params })
    
    if (ordersResponse.success) {
      orders.value = ordersResponse.data.orders
    }
  } catch (error: any) {
    toast.error('Có lỗi xảy ra khi tải danh sách đơn hàng')
    console.error('Error fetching orders:', error)
  } finally {
    loading.value = false
  }
}

const formatDateTime = (date: string) => {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

const toNumber = (val: unknown): number => {
  if (val == null || val === '') return 0
  const n = Number(val)
  return Number.isFinite(n) ? n : 0
}

const formatCurrency = (amount: number) => {
  return '$' + new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'Đang xử lý',
    approved: 'Hoàn thành',
    rejected: 'Từ chối',
    cancelled: 'Hủy',
    waiting_deposit: 'Chờ nạp tiền'
  }
  return statusMap[status] || status
}

const isPendingOrder = (order: any) => {
  const status = String(order?.status || '').toLowerCase();
  return status === 'pending' || status === 'waiting_deposit';
}

const onConfirmOrder = async (order: any) => {
  if (!isPendingOrder(order)) return;
  confirmingId.value = order.id;
  try {
    const res = await $fetch(`/api/user/orders/${order.id}/confirm`, {
      method: 'POST',
    }) as { success?: boolean; message?: string; data?: any };

    // **LOGIC ĐÚNG:**
    // Hiển thị bất kỳ thông báo nào từ API trả về
    if (res?.message) {
      const newStatus = res.data?.status;
      if (newStatus === 'waiting_deposit') {
        toast.info(res.message); // Dùng màu xanh dương cho thông báo "chờ"
      } else {
        toast.success(res.message); // Dùng màu xanh lá cho "thành công"
      }
    }
    await fetchOrders(); // Luôn tải lại danh sách
    
  } catch (err: any) {
    // Bắt lỗi thực sự từ server (vd: số dư âm không cho tạo đơn mới)
    const msg = err?.data?.message || err?.message || 'Có lỗi xảy ra';
    toast.error(msg);
  } finally {
    confirmingId.value = null;
  }
}

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzMzMzMzMyIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg=='
}

onMounted(() => {
  fetchOrders()
})
</script>

<style scoped>
.orders-container {
  min-height: 100vh;
  /* background: #000000; */
  color: white;
  padding-bottom: 80px;
}

.orders-header {
  display: flex;
  align-items: center;
  padding: 1rem 1.5rem;
  /* background: #000000; */
}

.back-button {
  background: #00796B;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.back-button:hover {
  background: #00695c;
}

.header-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
}

.logo-icon {
  height: 35px;
}

.filter-tabs {
  display: flex;
  gap: 0;
  padding: 0 1rem;
  border-bottom: 1px solid rgba(0, 121, 107, 0.3);
  /* background: #000000; */
}

.filter-tab {
  flex: 1;
  /* padding: 0.75rem; */
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  border-bottom: 2px solid transparent;
  font-size: 14px;
}

.filter-tab.active {
  color: #00796B;
  border-bottom-color: #00796B;
}

.filter-tab:hover {
  color: #00796B;
}

.orders-content {
  padding: 1rem;
}

.loading-container,
.empty-container {
  text-align: center;
  padding: 4rem 2rem;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(0, 121, 107, 0.2);
  border-top: 4px solid #00796B;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.order-card {
  background: rgba(0, 0, 0, 0.9);
  border: 2px solid #00796B;
  border-radius: 8px;
  padding: 1rem;
  position: relative;
  overflow: visible;
}

/* Hexagonal border effect with green dots at corners */
.order-card::before {
  content: '';
  position: absolute;
  top: -6px;
  left: -6px;
  width: 12px;
  height: 12px;
  background: #00796B;
  border-radius: 50%;
  z-index: 2;
}

.order-card::after {
  content: '';
  position: absolute;
  top: -6px;
  right: -6px;
  width: 12px;
  height: 12px;
  background: #00796B;
  border-radius: 50%;
  z-index: 2;
}

.order-financial {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(0, 121, 107, 0.3);
}

.financial-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.financial-label {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.6);
}

.financial-value {
  font-size: 1rem;
  font-weight: 600;
  color: white;
}

.financial-value.profit {
  color: #00796B;
}

.order-details {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;
  min-width: 0;
}

.product-name {
  font-size: 0.9rem;
  font-weight: 500;
  color: white;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-image-wrapper {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #00796B;
  flex-shrink: 0;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.order-status-section {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
  flex-shrink: 0;
}

.status-profit-row {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.4rem;
}

.status-row-top {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.order-amount-profit {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.2rem;
}

.order-amount-label {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.7);
}

.order-amount-value {
  color: white;
  font-weight: 600;
}

.btn-confirm-order {
  background: #00796B;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 0.85rem;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.2s;
}

.btn-confirm-order:hover:not(:disabled) {
  background: #00695c;
}

.btn-confirm-order:disabled {
  opacity: 0.8;
  cursor: not-allowed;
}

.profit-badge {
  font-size: 0.85rem;
  font-weight: 600;
  color: #00796B;
}

.status-button {
  border: none;
  border-radius: 6px;
  padding: 0.4rem 0.75rem;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: capitalize;
  min-width: 90px;
  text-align: center;
}

.status-button.pending {
  background-color: #4a5568; /* Gray */
  color: white;
}

.status-button.approved {
  background-color: #38a169; /* Green */
  color: white;
}

.status-button.rejected,
.status-button.cancelled {
  background-color: #e53e3e; /* Red */
  color: white;
}

.status-button.waiting_deposit {
  background-color: #ddb44f; /* Yellow */
  color: #1a202c; /* Dark text for better contrast */
}

.order-timestamp {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.6);
}

.empty-container p {
  color: rgba(255, 255, 255, 0.6);
  font-size: 1rem;
}

@media (max-width: 768px) {
  .order-card {
    padding: 1rem;
  }

  .order-details {
    flex-direction: column;
    align-items: flex-start;
  }

  .product-info {
    width: 100%;
  }

  .product-name {
    white-space: normal;
    word-wrap: break-word;
  }

  .order-status-section {
    align-items: flex-start;
    width: 100%;
  }

  .product-image-wrapper {
    width: 50px;
    height: 50px;
  }

  .status-profit-row {
    align-items: flex-start;
  }

  .order-amount-profit {
    align-items: flex-start;
  }
}
</style>
