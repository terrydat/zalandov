<template>
  <AdminLayout>
    <div class="vip-levels-page">
      <div class="page-header">
        <h2>Quản lý cấp độ VIP</h2>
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
          <button @click="openCreateModal" class="btn btn-primary">
            + Thêm VIP mới
          </button>
        </div>
      </div>

      <div class="table-container">
        <table class="vip-levels-table">
          <thead>
            <tr>
              <th>Thứ tự</th>
              <th>Tên</th>
              <th>Số tiền tối thiểu</th>
              <th>Hoa hồng (%)</th>
              <th>Đơn hàng/ngày</th>
              <th>Shield Class</th>
              <th>Ngày tạo</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="8" class="loading-cell">
                <div class="loading-spinner"></div>
                <span>Đang tải...</span>
              </td>
            </tr>
            <tr v-else-if="vipLevels.length === 0">
              <td colspan="8" class="empty-cell">
                Chưa có cấp độ VIP nào
              </td>
            </tr>
            <tr v-else v-for="level in vipLevels" :key="level.id">
              <td>{{ level.order }}</td>
              <td><strong>{{ level.name }}</strong></td>
              <td>${{ formatNumber(level.minAmount) }}</td>
              <td>{{ formatNumber(level.commission) }}%</td>
              <td>{{ level.maxOrdersPerDay }}</td>
              <td><code class="code-text">{{ level.shieldClass }}</code></td>
              <td>{{ formatDate(level.createdAt) }}</td>
              <td>
                <div class="action-buttons">
                  <button 
                    @click="openEditModal(level)"
                    class="btn btn-sm btn-info"
                    :disabled="updating"
                  >
                    Chỉnh sửa
                  </button>
                  <button 
                    @click="confirmDelete(level)"
                    class="btn btn-sm btn-danger"
                    :disabled="updating"
                  >
                    Xóa
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination-wrap">
        <div v-if="total > 0" class="pagination-summary">
          Hiển thị {{ rangeStart }}–{{ rangeEnd }} trong tổng {{ total }} cấp độ VIP
        </div>
        <div v-if="totalPages > 1" class="pagination">
          <button 
            @click="changePage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="pagination-btn"
          >
            Trước
          </button>
          <span class="page-info">
            Trang {{ currentPage }} / {{ totalPages }}
          </span>
          <button 
            @click="changePage(currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="pagination-btn"
          >
            Sau
          </button>
        </div>
      </div>

      <!-- Create Modal -->
      <div v-if="createModal" class="modal-overlay" @click="createModal = false">
        <div class="modal-content" @click.stop>
          <h3>Thêm cấp độ VIP mới</h3>
          <div class="modal-form">
            <label>Tên cấp độ VIP <span class="required">*</span>:</label>
            <input 
              v-model="formData.name" 
              type="text" 
              placeholder="VD: Normal, VIP2, VIP3..."
              class="modal-input"
            >
            <label>Số tiền tối thiểu ($) <span class="required">*</span>:</label>
            <input 
              v-model.number="formData.minAmount" 
              type="number" 
              min="0"
              step="0.01"
              placeholder="VD: 200.00"
              class="modal-input"
            >
            <label>Hoa hồng (%) <span class="required">*</span>:</label>
            <input 
              v-model.number="formData.commission" 
              type="number" 
              min="0"
              max="100"
              step="0.01"
              placeholder="VD: 0.3 hoặc 10"
              class="modal-input"
            >
            <label>Đơn hàng tối đa trong ngày <span class="required">*</span>:</label>
            <input 
              v-model.number="formData.maxOrdersPerDay" 
              type="number" 
              min="1"
              placeholder="VD: 40"
              class="modal-input"
            >
            <label>Shield Class <span class="required">*</span>:</label>
            <input 
              v-model="formData.shieldClass" 
              type="text" 
              placeholder="VD: bronze, silver, gold, diamond"
              class="modal-input"
            >
            <label>Shield Text <span class="required">*</span>:</label>
            <input 
              v-model="formData.shieldText" 
              type="text" 
              placeholder="VD: BRONZE, SILVER, GOLD"
              class="modal-input"
            >
            <label>Emoji:</label>
            <input 
              v-model="formData.emoji" 
              type="text" 
              placeholder="VD: 🛡️ (mặc định: 🛡️)"
              class="modal-input"
            >
            <label>Thứ tự hiển thị:</label>
            <input 
              v-model.number="formData.order" 
              type="number" 
              min="0"
              placeholder="Để trống = tự động (cuối danh sách)"
              class="modal-input"
            >
          </div>
          <div class="modal-actions">
            <button @click="createModal = false" class="btn btn-secondary">Hủy</button>
            <button @click="handleCreate" class="btn btn-primary" :disabled="!isFormValid || creating">
              {{ creating ? 'Đang tạo...' : 'Tạo VIP' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Edit Modal -->
      <div v-if="editModal" class="modal-overlay" @click="editModal = null">
        <div class="modal-content" @click.stop>
          <h3>Chỉnh sửa cấp độ VIP</h3>
          <div class="modal-form">
            <label>Tên cấp độ VIP <span class="required">*</span>:</label>
            <input 
              v-model="editFormData.name" 
              type="text" 
              placeholder="VD: Normal, VIP2, VIP3..."
              class="modal-input"
            >
            <label>Số tiền tối thiểu ($) <span class="required">*</span>:</label>
            <input 
              v-model.number="editFormData.minAmount" 
              type="number" 
              min="0"
              step="0.01"
              placeholder="VD: 200.00"
              class="modal-input"
            >
            <label>Hoa hồng (%) <span class="required">*</span>:</label>
            <input 
              v-model.number="editFormData.commission" 
              type="number" 
              min="0"
              max="100"
              step="0.01"
              placeholder="VD: 0.3 hoặc 10"
              class="modal-input"
            >
            <label>Đơn hàng tối đa trong ngày <span class="required">*</span>:</label>
            <input 
              v-model.number="editFormData.maxOrdersPerDay" 
              type="number" 
              min="1"
              placeholder="VD: 40"
              class="modal-input"
            >
            <label>Shield Class <span class="required">*</span>:</label>
            <input 
              v-model="editFormData.shieldClass" 
              type="text" 
              placeholder="VD: bronze, silver, gold, diamond"
              class="modal-input"
            >
            <label>Shield Text <span class="required">*</span>:</label>
            <input 
              v-model="editFormData.shieldText" 
              type="text" 
              placeholder="VD: BRONZE, SILVER, GOLD"
              class="modal-input"
            >
            <label>Emoji:</label>
            <input 
              v-model="editFormData.emoji" 
              type="text" 
              placeholder="VD: 🛡️ (mặc định: 🛡️)"
              class="modal-input"
            >
            <label>Thứ tự hiển thị:</label>
            <input 
              v-model.number="editFormData.order" 
              type="number" 
              min="0"
              placeholder="Để trống = tự động (cuối danh sách)"
              class="modal-input"
            >
          </div>
          <div class="modal-actions">
            <button @click="editModal = null" class="btn btn-secondary">Hủy</button>
            <button @click="handleEdit" class="btn btn-info" :disabled="!isEditFormValid || updating">
              {{ updating ? 'Đang cập nhật...' : 'Cập nhật' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div v-if="vipToDelete" class="modal-overlay" @click="vipToDelete = null">
        <div class="modal-content" @click.stop>
          <h3>Xác nhận xóa</h3>
          <p>Bạn có chắc chắn muốn xóa cấp độ VIP <strong>{{ vipToDelete.name }}</strong>?</p>
          <p class="warning-text">Hành động này không thể hoàn tác!</p>
          <div class="modal-actions">
            <button @click="vipToDelete = null" class="btn btn-secondary">Hủy</button>
            <button @click="handleDelete" class="btn btn-danger" :disabled="updating">
              {{ updating ? 'Đang xóa...' : 'Xóa' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
const toast = useToast()
const vipLevels = ref<any[]>([])
const loading = ref(true)
const currentPage = ref(1)
const totalPages = ref(1)
const total = ref(0)
const limit = ref(10)
const creating = ref(false)
const updating = ref(false)
const createModal = ref(false)
const editModal = ref<any>(null)
const vipToDelete = ref<any>(null)

const formData = ref({
  name: '',
  minAmount: null as number | null,
  commission: null as number | null,
  maxOrdersPerDay: null as number | null,
  shieldClass: '',
  shieldText: '',
  emoji: '🛡️',
  order: null as number | null
})

const editFormData = ref({
  name: '',
  minAmount: null as number | null,
  commission: null as number | null,
  maxOrdersPerDay: null as number | null,
  shieldClass: '',
  shieldText: '',
  emoji: '🛡️',
  order: null as number | null
})

const isFormValid = computed(() => {
  const comm = formData.value.commission
  const commOk = comm !== null && comm >= 0 && comm <= 100
  return formData.value.name.trim() !== '' &&
         formData.value.minAmount !== null && formData.value.minAmount >= 0 &&
         commOk &&
         formData.value.maxOrdersPerDay !== null && formData.value.maxOrdersPerDay >= 1 &&
         formData.value.shieldClass.trim() !== '' &&
         formData.value.shieldText.trim() !== ''
})

const isEditFormValid = computed(() => {
  const comm = editFormData.value.commission
  const commOk = comm !== null && comm >= 0 && comm <= 100
  return editFormData.value.name.trim() !== '' &&
         editFormData.value.minAmount !== null && editFormData.value.minAmount >= 0 &&
         commOk &&
         editFormData.value.maxOrdersPerDay !== null && editFormData.value.maxOrdersPerDay >= 1 &&
         editFormData.value.shieldClass.trim() !== '' &&
         editFormData.value.shieldText.trim() !== ''
})

// Lấy danh sách VIP levels (có phân trang)
const fetchVipLevels = async () => {
  loading.value = true
  try {
    const response = await $fetch('/api/admin/vip-levels', {
      params: { page: currentPage.value, limit: limit.value },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      vipLevels.value = response.data
      if (response.pagination) {
        totalPages.value = response.pagination.totalPages
        total.value = response.pagination.total
      }
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi tải danh sách cấp độ VIP')
  } finally {
    loading.value = false
  }
}

const onLimitChange = () => {
  currentPage.value = 1
  fetchVipLevels()
}

const changePage = (page: number) => {
  currentPage.value = page
  fetchVipLevels()
}

const rangeStart = computed(() => {
  if (total.value === 0) return 0
  return (currentPage.value - 1) * limit.value + 1
})
const rangeEnd = computed(() => Math.min(currentPage.value * limit.value, total.value))

// Mở modal tạo mới
const openCreateModal = () => {
  formData.value = {
    name: '',
    minAmount: null,
    commission: null,
    maxOrdersPerDay: null,
    shieldClass: '',
    shieldText: '',
    emoji: '🛡️',
    order: null
  }
  createModal.value = true
}

// Tạo VIP level mới
const handleCreate = async () => {
  if (!isFormValid.value) {
    toast.error('Vui lòng điền đầy đủ thông tin')
    return
  }

  creating.value = true
  try {
    const response = await $fetch('/api/admin/vip-levels', {
      method: 'POST',
      body: {
        name: formData.value.name.trim(),
        minAmount: formData.value.minAmount,
        commission: formData.value.commission,
        maxOrdersPerDay: formData.value.maxOrdersPerDay,
        shieldClass: formData.value.shieldClass.trim(),
        shieldText: formData.value.shieldText.trim(),
        emoji: formData.value.emoji || '🛡️',
        order: formData.value.order !== null ? formData.value.order : undefined
      },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success('Tạo cấp độ VIP thành công')
      createModal.value = false
      fetchVipLevels()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi tạo cấp độ VIP')
  } finally {
    creating.value = false
  }
}

// Format số
const formatNumber = (num: number) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num)
}

// Mở modal chỉnh sửa
const openEditModal = (level: any) => {
  editModal.value = level
  editFormData.value = {
    name: level.name,
    minAmount: level.minAmount,
    commission: level.commission,
    maxOrdersPerDay: level.maxOrdersPerDay,
    shieldClass: level.shieldClass,
    shieldText: level.shieldText,
    emoji: level.emoji || '🛡️',
    order: level.order
  }
}

// Cập nhật VIP level
const handleEdit = async () => {
  if (!editModal.value || !isEditFormValid.value) {
    toast.error('Vui lòng điền đầy đủ thông tin')
    return
  }

  updating.value = true
  try {
    const response = await $fetch(`/api/admin/vip-levels/${editModal.value.id}`, {
      method: 'PUT',
      body: {
        name: editFormData.value.name.trim(),
        minAmount: editFormData.value.minAmount,
        commission: editFormData.value.commission,
        maxOrdersPerDay: editFormData.value.maxOrdersPerDay,
        shieldClass: editFormData.value.shieldClass.trim(),
        shieldText: editFormData.value.shieldText.trim(),
        emoji: editFormData.value.emoji || '🛡️',
        order: editFormData.value.order !== null ? editFormData.value.order : undefined
      },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success('Cập nhật cấp độ VIP thành công')
      editModal.value = null
      fetchVipLevels()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi cập nhật cấp độ VIP')
  } finally {
    updating.value = false
  }
}

// Xác nhận xóa
const confirmDelete = (level: any) => {
  vipToDelete.value = level
}

// Xóa VIP level
const handleDelete = async () => {
  if (!vipToDelete.value) return
  
  updating.value = true
  try {
    const response = await $fetch(`/api/admin/vip-levels/${vipToDelete.value.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success('Đã xóa cấp độ VIP thành công')
      vipToDelete.value = null
      fetchVipLevels()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi xóa cấp độ VIP')
  } finally {
    updating.value = false
  }
}

// Format ngày
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchVipLevels()
})

definePageMeta({
  layout: false,
  middleware: 'admin'
})
</script>

<style scoped>
.vip-levels-page {
  max-width: 1400px;
  margin: 0 auto;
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

.pagination-wrap {
  margin-top: 1.5rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.pagination-summary {
  font-size: 0.9rem;
  color: #666;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
}

.pagination-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #e0e0e0;
  background: white;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #00796B;
  color: #00796B;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #666;
  font-size: 0.9rem;
}

.table-container {
  background: white;
  border-radius: 1rem;
  overflow-x: auto;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  -webkit-overflow-scrolling: touch;
}

.vip-levels-table {
  width: 100%;
  min-width: 600px;
  border-collapse: collapse;
}

.vip-levels-table thead {
  background: #f8f9fa;
}

.vip-levels-table th {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #666;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.vip-levels-table td {
  padding: 1rem;
  border-top: 1px solid #e0e0e0;
}

.vip-levels-table tbody tr:hover {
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

.code-text {
  background: #f0f0f0;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-family: monospace;
  font-size: 0.875rem;
  font-weight: 600;
  color: #00796B;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: #00796B;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #005a4f;
}

.btn-secondary {
  background: #e0e0e0;
  color: #333;
}

.btn-secondary:hover {
  background: #d0d0d0;
}

/* Modal */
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
}

.modal-content {
  background: white;
  border-radius: 1rem;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content h3 {
  margin: 0 0 1.5rem 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.modal-form label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #333;
}

.modal-form .required {
  color: #f44336;
}

.modal-input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: border-color 0.2s;
  font-family: inherit;
}

.modal-input:focus {
  outline: none;
  border-color: #00796B;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.8rem;
}

.btn-info {
  background: #2196f3;
  color: white;
}

.btn-info:hover:not(:disabled) {
  background: #1976d2;
}

.btn-danger {
  background: #f44336;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #d32f2f;
}

.warning-text {
  color: #f44336;
  font-size: 0.875rem;
  margin-top: 0.5rem !important;
}
</style>

