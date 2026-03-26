<template>
  <AdminLayout>
    <div class="orders-page">
      <div class="page-header">
        <h2>Quản lý đơn hàng</h2>
        <div class="header-actions">
          <label class="limit-label">
            Hiển thị
            <select v-model.number="limit" class="limit-select" @change="onLimitChange">
              <option :value="5">5</option>
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
            </select>
            / trang
          </label>
          <input 
            v-model="searchUsername" 
            type="text" 
            placeholder="Tìm kiếm theo họ tên..." 
            class="search-input"
            @input="handleSearch"
          >
          <select v-model="activeFilter" @change="fetchOrders" class="filter-select">
            <option value="">Tất cả trạng thái</option>
            <option value="pending">Đang xử lý</option>
            <option value="approved">Hoàn thành</option>
            <option value="rejected">Từ chối</option>
            <option value="cancelled">Hủy</option>
          </select>
        </div>
      </div>

      <div class="table-container">
        <table class="orders-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Người dùng</th>
              <th>Sản phẩm</th>
              <th>Ảnh</th>
              <th>Giá</th>
              <th>Hoa hồng</th>
              <th>Trạng thái</th>
              <th>Ngày tạo</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="9" class="loading-cell">
                <div class="loading-spinner"></div>
                <span>Đang tải...</span>
              </td>
            </tr>
            <tr v-else-if="orders.length === 0">
              <td colspan="9" class="empty-cell">
                Chưa có đơn hàng nào
              </td>
            </tr>
            <tr v-else v-for="order in orders" :key="order.id">
              <td>
                <code class="order-id">{{ order.id.slice(0, 8) }}...</code>
              </td>
              <td>
                <div class="user-info">
                  <div class="user-name">{{ order.userName }}</div>
                  <div class="user-code">{{ order.userReferralCode }}</div>
                </div>
              </td>
              <td><strong>{{ order.productName }}</strong></td>
              <td>
                <img 
                  :src="order.productImage || '/images/default-product.jpg'" 
                  :alt="order.productName"
                  class="product-image"
                  @error="handleImageError"
                />
              </td>
              <td>
                <span class="price-amount">{{ formatCurrency(order.productPrice) }}</span>
              </td>
              <td>
                <span class="commission-amount">{{ formatCurrency(order.commission) }}</span>
              </td>
              <td>
                <span class="status-badge" :class="order.status">
                  {{ getStatusText(order.status) }}
                </span>
              </td>
              <td>{{ formatDate(order.createdAt) }}</td>
              <td class="action-cell">
                <div class="action-buttons-row">
                  <button
                    type="button"
                    class="btn btn-sm btn-confirm-order"
                    :class="{ 'btn-confirm-order--disabled': !isPendingOrder(order) }"
                    :disabled="updating || !isPendingOrder(order)"
                    @click="isPendingOrder(order) && updateStatus(order.id, 'approved')"
                  >
                    {{ isPendingOrder(order) ? 'Xác nhận đơn hàng' : 'Đã xử lý' }}
                  </button>
                  <div class="action-dropdown-wrapper">
                    <button
                      type="button"
                      class="btn btn-sm btn-dropdown-trigger"
                      :disabled="updating"
                      :class="{ open: openDropdownId === order.id }"
                      @click="toggleDropdown(order.id)"
                    >
                      Hành động
                      <span class="dropdown-chevron">▼</span>
                    </button>
                    <div
                      v-if="openDropdownId === order.id"
                      class="action-dropdown-menu"
                      @click.stop
                    >
                      <button
                        v-if="order.status === 'pending'"
                        type="button"
                        class="dropdown-item dropdown-item-success"
                        @click="updateStatus(order.id, 'approved'); closeDropdown()"
                      >
                        Duyệt
                      </button>
                    <button
                      v-if="order.status === 'pending'"
                      type="button"
                      class="dropdown-item dropdown-item-danger"
                      @click="updateStatus(order.id, 'rejected'); closeDropdown()"
                    >
                      Từ chối
                    </button>
                    <button
                      v-if="order.status === 'rejected'"
                      type="button"
                      class="dropdown-item dropdown-item-success"
                      @click="updateStatus(order.id, 'approved'); closeDropdown()"
                    >
                      Duyệt lại
                    </button>
                    <button type="button" class="dropdown-item dropdown-item-info" @click="openDetailModal(order); closeDropdown()">
                      Chi tiết
                    </button>
                    <button type="button" class="dropdown-item dropdown-item-reward" @click="openRewardOrderModal(order); closeDropdown()">
                      Đơn hàng thưởng
                    </button>
                  </div>
                </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination-container">
        <div class="pagination-summary" v-if="totalItems > 0">
          Hiển thị {{ rangeStart }}–{{ rangeEnd }} trong tổng {{ totalItems }} đơn hàng
        </div>
        <div v-if="totalPages > 1" class="pagination">
          <button 
            @click="changePage(1)"
            :disabled="currentPage === 1"
            class="pagination-btn"
            title="Trang đầu"
          >
            «
          </button>
          <button 
            @click="changePage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="pagination-btn"
          >
            Trước
          </button>
          
          <template v-if="totalPages <= 7">
            <button 
              v-for="page in totalPages" 
              :key="page"
              @click="changePage(page)"
              :class="['pagination-btn', 'page-number', { active: currentPage === page }]"
            >
              {{ page }}
            </button>
          </template>
          <template v-else>
            <button 
              v-if="currentPage > 3"
              @click="changePage(1)"
              :class="['pagination-btn', 'page-number']"
            >
              1
            </button>
            <span v-if="currentPage > 4" class="pagination-ellipsis">...</span>
            
            <button 
              v-for="page in visiblePages" 
              :key="page"
              @click="changePage(page)"
              :class="['pagination-btn', 'page-number', { active: currentPage === page }]"
            >
              {{ page }}
            </button>
            
            <span v-if="currentPage < totalPages - 3" class="pagination-ellipsis">...</span>
            <button 
              v-if="currentPage < totalPages - 2"
              @click="changePage(totalPages)"
              :class="['pagination-btn', 'page-number']"
            >
              {{ totalPages }}
            </button>
          </template>
          
          <button 
            @click="changePage(currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="pagination-btn"
          >
            Sau
          </button>
          <button 
            @click="changePage(totalPages)"
            :disabled="currentPage === totalPages"
            class="pagination-btn"
            title="Trang cuối"
          >
            »
          </button>
        </div>
      </div>

      <!-- Detail Modal -->
      <div v-if="detailModal" class="modal-overlay" @click="detailModal = null">
        <div class="modal-content modal-large" @click.stop>
          <div class="modal-header">
            <h3>Chi tiết đơn hàng</h3>
            <button @click="detailModal = null" class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <div class="detail-section">
              <h4>Thông tin đơn hàng</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label>ID:</label>
                  <span>{{ detailModal.id }}</span>
                </div>
                <div class="detail-item">
                  <label>Trạng thái:</label>
                  <span class="status-badge" :class="detailModal.status">
                    {{ getStatusText(detailModal.status) }}
                  </span>
                </div>
                <div class="detail-item">
                  <label>Ngày tạo:</label>
                  <span>{{ formatDate(detailModal.createdAt) }}</span>
                </div>
                <div class="detail-item">
                  <label>Ngày xử lý:</label>
                  <span>{{ detailModal.processedAt ? formatDate(detailModal.processedAt) : 'Chưa xử lý' }}</span>
                </div>
                <div class="detail-item">
                  <label>Người xử lý:</label>
                  <span>{{ detailModal.processedByEmail || 'Chưa có' }}</span>
                </div>
              </div>
            </div>

            <div class="detail-section">
              <h4>Thông tin người dùng</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label>Email:</label>
                  <span>{{ detailModal.userName }}</span>
                </div>
                <div class="detail-item">
                  <label>Mã giới thiệu:</label>
                  <span><code>{{ detailModal.userReferralCode }}</code></span>
                </div>
              </div>
            </div>

            <div class="detail-section">
              <h4>Thông tin sản phẩm</h4>
              <div class="product-detail">
                <img 
                  :src="detailModal.productImage || '/images/default-product.jpg'" 
                  :alt="detailModal.productName"
                  class="detail-product-image"
                  @error="handleImageError"
                />
                <div class="product-info">
                  <div class="detail-item">
                    <label>Tên sản phẩm:</label>
                    <span><strong>{{ detailModal.productName }}</strong></span>
                  </div>
                  <div class="detail-item">
                    <label>Giá:</label>
                    <span>{{ formatCurrency(detailModal.productPrice) }}</span>
                  </div>
                  <div class="detail-item">
                    <label>Hoa hồng:</label>
                    <span class="commission-amount">{{ formatCurrency(detailModal.commission) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="detail-section">
              <h4>Ghi chú</h4>
              <div class="detail-item">
                <textarea 
                  v-model="detailModalNote" 
                  placeholder="Nhập ghi chú..."
                  class="note-textarea"
                  rows="3"
                ></textarea>
              </div>
            </div>

            <div v-if="detailModal.status === 'pending'" class="modal-actions">
              <button 
                @click="updateStatus(detailModal.id, 'approved')"
                class="btn btn-success"
                :disabled="updating"
              >
                Duyệt đơn hàng
              </button>
              <button 
                @click="updateStatus(detailModal.id, 'rejected')"
                class="btn btn-danger"
                :disabled="updating"
              >
                Từ chối đơn hàng
              </button>
            </div>
            <div v-else-if="detailModal.status === 'rejected'" class="modal-actions">
              <button 
                @click="updateStatus(detailModal.id, 'approved')"
                class="btn btn-success"
                :disabled="updating"
              >
                Duyệt lại
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Đơn hàng thưởng -->
      <div v-if="rewardOrderModal" class="modal-overlay reward-modal-overlay" @click="rewardOrderModal = null">
        <div class="modal-content modal-content-reward" @click.stop>
          <div class="reward-modal-header">
            <h3 class="reward-modal-title">Đơn hàng thưởng</h3>
            <p class="reward-modal-user">{{ rewardOrderModal.userName }}</p>
          </div>
          <div class="reward-modal-body">
            <div class="reward-list-section" v-if="rewardConfigsList.length > 0">
              <h4 class="reward-section-title">Đã đặt</h4>
              <ul class="reward-list">
                <li v-for="c in rewardConfigsList" :key="c.id" class="reward-list-item">
                  <span class="reward-list-text">Đơn #<strong>{{ c.orderNumberInDay }}</strong> → {{ c.productName }}</span>
                  <button type="button" class="btn btn-sm btn-danger btn-reward-remove" :disabled="savingReward" @click="deleteRewardConfig(c.id)">Xóa</button>
                </li>
              </ul>
            </div>
            <div class="reward-form-section">
              <h4 class="reward-section-title">Thêm đơn thưởng</h4>
              <div class="reward-form-grid">
                <div class="reward-form-group">
                  <label class="field-label">Đơn số trong ngày</label>
                  <input v-model.number="rewardOrderNumberInDay" type="number" min="1" class="reward-input" placeholder="VD: 21">
                </div>
                <div class="reward-form-group">
                  <label class="field-label">Cấp độ</label>
                  <select v-model="rewardLevelId" class="reward-select" @change="fetchProductsByLevel">
                    <option value="">Chọn cấp độ</option>
                    <option v-for="v in vipLevels" :key="v.id" :value="v.id">{{ v.name }}</option>
                  </select>
                </div>
                <div class="reward-form-group reward-form-group-full">
                  <label class="field-label">Sản phẩm</label>
                  <select v-model="rewardProductId" class="reward-select" :disabled="!rewardLevelId || productsByLevel.length === 0">
                    <option value="">Chọn sản phẩm</option>
                    <option v-for="p in productsByLevel" :key="p.id" :value="p.id">{{ p.name }} — {{ formatCurrency(p.price) }}</option>
                  </select>
                  <span v-if="rewardLevelId && loadingProducts" class="loading-text">Đang tải...</span>
                  <span v-else-if="rewardLevelId && !loadingProducts && productsByLevel.length === 0" class="hint-text">Không có sản phẩm</span>
                </div>
              </div>
            </div>
          </div>
          <div class="reward-modal-actions">
            <button @click="rewardOrderModal = null" class="btn btn-secondary reward-btn">Đóng</button>
            <button
              @click="submitRewardOrder"
              class="btn btn-success reward-btn"
              :disabled="savingReward || !rewardOrderNumberInDay || !rewardProductId"
            >
              {{ savingReward ? 'Đang lưu...' : 'Thêm đơn hàng thưởng' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
const toast = useToast()
const orders = ref<any[]>([])
const loading = ref(true)
const updating = ref(false)
const currentPage = ref(1)
const totalPages = ref(1)
const totalItems = ref(0)
const limit = ref(10)
const activeFilter = ref<string>('')
const searchUsername = ref<string>('')
const detailModal = ref<any>(null)
const detailModalNote = ref<string>('')
const openDropdownId = ref<string | null>(null)
const rewardOrderModal = ref<any>(null)
const rewardConfigsList = ref<any[]>([])
const rewardOrderNumberInDay = ref<number>(21)
const rewardLevelId = ref<string>('')
const rewardProductId = ref<string>('')
const vipLevels = ref<any[]>([])
const productsByLevel = ref<any[]>([])
const loadingProducts = ref(false)
const savingReward = ref(false)

// Lấy danh sách đơn hàng
const fetchOrders = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      limit: limit.value
    }
    
    if (activeFilter.value) {
      params.status = activeFilter.value
    }
    
    if (searchUsername.value.trim()) {
      params.searchUsername = searchUsername.value.trim()
    }

    const response = await $fetch('/api/admin/orders', {
      params,
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      orders.value = response.data.orders
      totalPages.value = response.data.pagination.totalPages
      totalItems.value = response.data.pagination.total
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi tải danh sách đơn hàng')
  } finally {
    loading.value = false
  }
}

// Tìm kiếm với debounce
let searchTimeout: NodeJS.Timeout
const handleSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    fetchOrders()
  }, 500)
}

// Tính toán các trang hiển thị
const visiblePages = computed(() => {
  const pages: number[] = []
  const total = totalPages.value
  const current = currentPage.value
  
  if (total <= 7) {
    // Nếu tổng số trang <= 7, hiển thị tất cả
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    // Nếu nhiều hơn 7 trang, hiển thị một số trang quanh trang hiện tại
    let start = Math.max(1, current - 2)
    let end = Math.min(total, current + 2)
    
    // Đảm bảo luôn có 5 số trang
    if (end - start < 4) {
      if (start === 1) {
        end = Math.min(total, start + 4)
      } else {
        start = Math.max(1, end - 4)
      }
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i)
    }
  }
  
  return pages
})

const onLimitChange = () => {
  currentPage.value = 1
  fetchOrders()
}

const rangeStart = computed(() => {
  if (totalItems.value === 0) return 0
  return (currentPage.value - 1) * limit.value + 1
})
const rangeEnd = computed(() => Math.min(currentPage.value * limit.value, totalItems.value))

// Đổi trang
const changePage = (page: number) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  // Scroll to top khi chuyển trang
  if (process.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  fetchOrders()
}

// Cập nhật trạng thái
const updateStatus = async (orderId: string, status: string) => {
  updating.value = true
  try {
    const response = await $fetch(`/api/admin/orders/${orderId}`, {
      method: 'PUT',
      body: {
        status,
        note: detailModal.value && detailModal.value.id === orderId ? detailModalNote.value : undefined
      },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success('Cập nhật trạng thái thành công')
      if (detailModal.value && detailModal.value.id === orderId) {
        detailModal.value = null
        detailModalNote.value = ''
      }
      fetchOrders()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi cập nhật trạng thái')
  } finally {
    updating.value = false
  }
}

// Mở modal chi tiết
const openDetailModal = (order: any) => {
  detailModal.value = { ...order }
  detailModalNote.value = order.note || ''
}

function toggleDropdown(orderId: string) {
  openDropdownId.value = openDropdownId.value === orderId ? null : orderId
}

function closeDropdown() {
  openDropdownId.value = null
}

// Đơn hàng thưởng: mở modal, load cấp độ và (nếu đã có config) load sản phẩm theo level
async function openRewardOrderModal(order: any) {
  rewardOrderModal.value = { ...order }
  rewardConfigsList.value = []
  rewardOrderNumberInDay.value = 21
  rewardLevelId.value = ''
  rewardProductId.value = ''
  productsByLevel.value = []
  const token = useCookie('auth-token').value
  try {
    const [vipRes, configRes] = await Promise.all([
      $fetch('/api/admin/vip-levels', { headers: { Authorization: `Bearer ${token}` } }),
      $fetch('/api/admin/reward-orders', { params: { userId: order.userId }, headers: { Authorization: `Bearer ${token}` } })
    ])
    if (vipRes?.success && vipRes.data) vipLevels.value = vipRes.data
    if (configRes?.success && Array.isArray(configRes.data)) rewardConfigsList.value = configRes.data
  } catch (_) {
    const res = await $fetch('/api/admin/vip-levels', { headers: { Authorization: `Bearer ${token}` } })
    if (res?.success && res.data) vipLevels.value = res.data
  }
}

async function fetchProductsByLevel() {
  if (!rewardLevelId.value) {
    productsByLevel.value = []
    return
  }
  loadingProducts.value = true
  try {
    const res = await $fetch('/api/admin/products', {
      params: { levelId: rewardLevelId.value },
      headers: { Authorization: `Bearer ${useCookie('auth-token').value}` }
    })
    if (res?.success && res.data) productsByLevel.value = res.data
    else productsByLevel.value = []
    if (!productsByLevel.value.some((p: any) => p.id === rewardProductId.value)) rewardProductId.value = ''
  } finally {
    loadingProducts.value = false
  }
}

async function submitRewardOrder() {
  if (!rewardOrderModal.value?.userId || !rewardOrderNumberInDay.value || !rewardProductId.value) return
  savingReward.value = true
  try {
    const res = await $fetch('/api/admin/reward-orders', {
      method: 'POST',
      body: {
        userId: rewardOrderModal.value.userId,
        orderNumberInDay: rewardOrderNumberInDay.value,
        productId: rewardProductId.value
      },
      headers: { Authorization: `Bearer ${useCookie('auth-token').value}` }
    })
    if (res?.success) {
      toast.success('Đã thêm đơn hàng thưởng')
      rewardOrderNumberInDay.value = 21
      rewardLevelId.value = ''
      rewardProductId.value = ''
      productsByLevel.value = []
      const configRes = await $fetch('/api/admin/reward-orders', {
        params: { userId: rewardOrderModal.value.userId },
        headers: { Authorization: `Bearer ${useCookie('auth-token').value}` }
      })
      if (configRes?.success && Array.isArray(configRes.data)) rewardConfigsList.value = configRes.data
    }
  } catch (e: any) {
    toast.error(e?.data?.message || 'Không thể lưu đơn hàng thưởng')
  } finally {
    savingReward.value = false
  }
}

async function deleteRewardConfig(id: string) {
  if (!rewardOrderModal.value?.userId) return
  savingReward.value = true
  try {
    await $fetch(`/api/admin/reward-orders/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${useCookie('auth-token').value}` }
    })
    toast.success('Đã xóa đơn hàng thưởng')
    const configRes = await $fetch('/api/admin/reward-orders', {
      params: { userId: rewardOrderModal.value.userId },
      headers: { Authorization: `Bearer ${useCookie('auth-token').value}` }
    })
    if (configRes?.success && Array.isArray(configRes.data)) rewardConfigsList.value = configRes.data
  } catch (e: any) {
    toast.error(e?.data?.message || 'Không thể xóa')
  } finally {
    savingReward.value = false
  }
}

// Format ngày
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// Format tiền tệ
const formatCurrency = (amount: number) => {
  return '$' + new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

// Lấy text trạng thái
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'Đang xử lý',
    approved: 'Hoàn thành',
    rejected: 'Từ chối',
    cancelled: 'Hủy'
  }
  return statusMap[status] || status
}

const isPendingOrder = (order: any) => String(order?.status || '').toLowerCase() === 'pending'

// Xử lý lỗi ảnh
const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzMzMzMzMyIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg=='
}

onMounted(() => {
  fetchOrders()
  const onDocClick = () => closeDropdown()
  document.addEventListener('click', onDocClick)
  onUnmounted(() => document.removeEventListener('click', onDocClick))
})

definePageMeta({
  layout: false,
  middleware: 'admin'
})
</script>

<style scoped>
.orders-page {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.page-header {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem 2rem;
  margin-bottom: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.page-header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a1a1a;
}

.header-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}

.limit-label {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: #555;
}

.limit-select {
  padding: 0.5rem 0.6rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  background: white;
  cursor: pointer;
  min-width: 4rem;
}

.limit-select:focus {
  outline: none;
  border-color: #00796B;
}

.search-input {
  padding: 0.75rem 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  width: 250px;
  transition: border-color 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #00796B;
}

.filter-select {
  padding: 0.75rem 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  background: white;
  cursor: pointer;
  transition: border-color 0.2s;
}

.filter-select:focus {
  outline: none;
  border-color: #00796B;
}

.table-container {
  background: white;
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow-x: auto;
}

.orders-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1200px;
}

.orders-table thead {
  background: #f8f9fa;
}

.orders-table th {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #666;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.orders-table td {
  padding: 1rem;
  border-top: 1px solid #e0e0e0;
  vertical-align: middle;
}

.orders-table tbody tr:hover {
  background: #f8f9fa;
}

.loading-cell,
.empty-cell {
  text-align: center;
  padding: 3rem !important;
  color: #999;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #00796B;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.order-id {
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  background: #f5f5f5;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.user-name {
  font-weight: 500;
  color: #1a1a1a;
}

.user-code {
  font-size: 0.85rem;
  color: #666;
  font-family: 'Courier New', monospace;
}

.product-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 0.5rem;
  border: 1px solid #e0e0e0;
}

.price-amount {
  font-weight: 600;
  color: #1a1a1a;
}

.commission-amount {
  font-weight: 600;
  color: #4caf50;
}

.status-badge {
  display: inline-block;
  padding: 0.375rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.85rem;
  font-weight: 500;
}

.status-badge.pending {
  background: rgba(255, 152, 0, 0.1);
  color: #ff9800;
}

.status-badge.approved {
  background: rgba(76, 175, 80, 0.1);
  color: #4caf50;
}

.status-badge.rejected {
  background: rgba(244, 67, 54, 0.1);
  color: #f44336;
}

.status-badge.cancelled {
  background: rgba(158, 158, 158, 0.1);
  color: #9e9e9e;
}

/* Cột Hành động - đủ rộng để hiển thị nút */
.orders-table .action-cell {
  min-width: 220px;
  white-space: nowrap;
}

/* Action buttons row */
.action-buttons-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn-confirm-order {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #2e7d32;
  color: white;
  padding: 0.5rem 0.85rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  min-width: 140px;
  flex-shrink: 0;
}

.btn-confirm-order:hover:not(:disabled) {
  background: #1b5e20;
}

.btn-confirm-order:disabled,
.btn-confirm-order.btn-confirm-order--disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn-confirm-order.btn-confirm-order--disabled {
  background: #9e9e9e;
  color: #fff;
}

/* Action dropdown */
.action-dropdown-wrapper {
  position: relative;
  display: inline-block;
}

.btn-dropdown-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: #00796B;
  color: white;
  padding: 0.5rem 0.85rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  cursor: pointer;
  min-width: 120px;
  justify-content: center;
}

.btn-dropdown-trigger:hover:not(:disabled) {
  background: #005a4f;
}

.btn-dropdown-trigger.open {
  background: #005a4f;
}

.dropdown-chevron {
  font-size: 0.65rem;
  opacity: 0.9;
  transition: transform 0.2s;
}

.btn-dropdown-trigger.open .dropdown-chevron {
  transform: rotate(180deg);
}

.action-dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 0.25rem;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 200px;
  z-index: 500;
  padding: 0.25rem 0;
}

.dropdown-item {
  display: block;
  width: 100%;
  padding: 0.5rem 1rem;
  text-align: left;
  border: none;
  background: none;
  font-size: 0.875rem;
  color: #333;
  cursor: pointer;
  transition: background 0.2s;
}

.dropdown-item:hover {
  background: #f5f5f5;
}

.dropdown-item-success { color: #2e7d32; }
.dropdown-item-danger { color: #c62828; }
.dropdown-item-info { color: #1565c0; }
.dropdown-item-reward { color: #6a1b9a; font-weight: 500; }

.action-buttons {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.8rem;
}

.btn-success {
  background: #4caf50;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: #45a049;
}

.btn-danger {
  background: #f44336;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #d32f2f;
}

.btn-warning {
  background: #ff9800;
  color: white;
}

.btn-warning:hover:not(:disabled) {
  background: #f57c00;
}

.btn-info {
  background: #2196f3;
  color: white;
}

.btn-info:hover:not(:disabled) {
  background: #1976d2;
}

.pagination-container {
  margin-top: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 1rem;
  background: white;
  border-radius: 1rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.pagination-summary,
.pagination-info {
  color: #666;
  font-size: 0.9rem;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.pagination-btn {
  min-width: 40px;
  height: 40px;
  padding: 0 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  background: white;
  color: #666;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #00796B;
  color: #00796B;
  background: #f0f9f8;
}

.pagination-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.pagination-btn.page-number {
  font-weight: 500;
}

.pagination-btn.page-number.active {
  background: #00796B;
  border-color: #00796B;
  color: white;
}

.pagination-btn.page-number.active:hover {
  background: #00695c;
  border-color: #00695c;
}

.pagination-ellipsis {
  padding: 0 0.5rem;
  color: #999;
  font-size: 0.9rem;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 2rem;
}

.modal-content {
  background: white;
  border-radius: 1rem;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.modal-large {
  max-width: 800px;
}

/* Reward modal - giao diện & responsive */
.reward-modal-overlay {
  padding: 1rem;
  align-items: flex-start;
  overflow-y: auto;
}

.modal-content-reward {
  max-width: 500px;
  width: 100%;
  margin: auto;
  padding: 0;
  border-radius: 12px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 2rem);
}

.reward-modal-header {
  padding: 1.35rem 1.5rem;
  background: #004D40;
  color: #fff;
}

.reward-modal-title {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  line-height: 1.3;
}

.reward-modal-user {
  margin: 0.5rem 0 0 0;
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.95);
  font-weight: 500;
  padding: 0.35rem 0.6rem 0;
  border-top: 1px solid rgba(255, 255, 255, 0.25);
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.15);
}

.reward-modal-body {
  padding: 1.25rem 1.5rem;
  overflow-y: auto;
  overflow-x: hidden;
  flex: 1;
  min-height: 0;
  min-width: 0;
}

.reward-section-title {
  margin: 0 0 0.75rem 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: #333;
  padding-bottom: 0.35rem;
  border-bottom: 2px solid #e8e8e8;
}

.reward-list-section {
  margin-bottom: 1.25rem;
}

.reward-list {
  list-style: none;
  padding: 0;
  margin: 0;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  max-height: 140px;
  overflow-y: auto;
  background: #fafafa;
}

.reward-list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.6rem 1rem;
  border-bottom: 1px solid #eee;
  font-size: 0.875rem;
  gap: 0.75rem;
  background: white;
}

.reward-list-item:last-child {
  border-bottom: none;
}

.reward-list-item + .reward-list-item {
  border-top: 1px solid #eee;
}

.reward-list-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.btn-reward-remove {
  flex-shrink: 0;
}

.reward-form-section .reward-section-title {
  margin-top: 0.25rem;
}

.reward-form-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.reward-form-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.reward-form-group-full {
  width: 100%;
}

.reward-input,
.reward-select {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
  padding: 0.65rem 0.9rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.9rem;
  background: white;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.reward-input:focus,
.reward-select:focus {
  outline: none;
  border-color: #00796B;
  box-shadow: 0 0 0 3px rgba(0, 121, 107, 0.12);
}

.reward-select:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
  color: #888;
}

.reward-modal-actions {
  display: flex;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #eee;
  background: #fafafa;
}

.reward-btn {
  flex: 1;
  min-width: 0;
}

@media (max-width: 480px) {
  .reward-modal-overlay {
    padding: 0.75rem;
    align-items: stretch;
  }

  .modal-content-reward {
    max-height: calc(100vh - 1.5rem);
  }

  .reward-modal-header,
  .reward-modal-body {
    padding: 1rem 1.25rem;
  }

  .reward-modal-actions {
    flex-direction: column;
    padding: 1rem 1.25rem;
  }

  .reward-btn {
    width: 100%;
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a1a1a;
}

.close-btn {
  background: none;
  border: none;
  font-size: 2rem;
  color: #666;
  cursor: pointer;
  line-height: 1;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #f5f5f5;
  color: #1a1a1a;
}

.modal-body {
  padding: 2rem;
}

.detail-section {
  margin-bottom: 2rem;
}

.detail-section h4 {
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #1a1a1a;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #f0f0f0;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-item label {
  font-size: 0.875rem;
  color: #666;
  font-weight: 500;
}

.detail-item span {
  color: #1a1a1a;
}

.detail-item code {
  font-family: 'Courier New', monospace;
  background: #f5f5f5;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.9rem;
}

.product-detail {
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
}

.detail-product-image {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border-radius: 0.5rem;
  border: 1px solid #e0e0e0;
  flex-shrink: 0;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.note-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  font-family: inherit;
  resize: vertical;
}

.note-textarea:focus {
  outline: none;
  border-color: #00796B;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e0e0e0;
}

/* Reward order modal */
.reward-description {
  margin: 0 0 1rem 0;
  padding: 0.75rem;
  background: #f0f7ff;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  color: #333;
}

.field-label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #666;
  font-size: 0.875rem;
}

.form-input,
.form-select {
  width: 100%;
  max-width: 320px;
  padding: 0.75rem 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 0.9rem;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #00796B;
}

.form-select:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
}

.loading-text,
.hint-text {
  display: block;
  margin-top: 0.5rem;
  font-size: 0.85rem;
  color: #666;
}

.hint-text {
  color: #ff9800;
}

.btn-secondary {
  background: #9e9e9e;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: #757575;
}

@media (max-width: 768px) {
  .orders-page {
    padding: 1rem;
  }

  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }

  .header-actions {
    flex-direction: column;
  }

  .search-input,
  .filter-select {
    width: 100%;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .product-detail {
    flex-direction: column;
  }

  .modal-content {
    margin: 1rem;
    max-height: calc(100vh - 2rem);
  }
}
</style>

