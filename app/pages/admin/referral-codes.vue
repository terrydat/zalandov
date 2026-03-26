<template>
  <AdminLayout>
    <div class="referral-codes-page">
      <div class="page-header">
        <h2>Quản lý mã giới thiệu</h2>
        <div class="header-actions">
          <button @click="openCreateModal" class="btn btn-primary">
            + Tạo mã mới
          </button>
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
            v-model="searchQuery" 
            type="text" 
            placeholder="Tìm kiếm mã..." 
            class="search-input"
            @input="handleSearch"
          >
          <select v-model="filterActive" @change="handleSearch" class="filter-select">
            <option :value="undefined">Tất cả</option>
            <option :value="true">Đang hoạt động</option>
            <option :value="false">Đã vô hiệu</option>
          </select>
        </div>
      </div>

      <div class="table-container">
        <table class="referral-codes-table">
          <thead>
            <tr>
              <th>Mã giới thiệu</th>
              <th>Trạng thái</th>
              <th>Đã sử dụng</th>
              <th>Giới hạn</th>
              <th>Mô tả</th>
              <th>Ngày tạo</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="loading-cell">
                <div class="loading-spinner"></div>
                <span>Đang tải...</span>
              </td>
            </tr>
            <tr v-else-if="referralCodes.length === 0">
              <td colspan="7" class="empty-cell">
                Không có mã giới thiệu nào
              </td>
            </tr>
            <tr v-else v-for="code in referralCodes" :key="code.id">
              <td>
                <code class="code-text">{{ code.code }}</code>
              </td>
              <td>
                <span class="status-badge" :class="code.isActive ? 'active' : 'inactive'">
                  {{ code.isActive ? 'Hoạt động' : 'Vô hiệu' }}
                </span>
              </td>
              <td>
                <span class="usage-count">{{ code.usedCount }}</span>
              </td>
              <td>
                <span class="usage-limit">{{ code.usageLimit ? code.usageLimit : 'Không giới hạn' }}</span>
              </td>
              <td>
                <span class="description">{{ code.description || '-' }}</span>
              </td>
              <td>{{ formatDate(code.createdAt) }}</td>
              <td>
                <div class="action-buttons">
                  <button 
                    @click="openEditModal(code)"
                    class="btn btn-sm btn-info"
                    :disabled="updating"
                  >
                    Chỉnh sửa
                  </button>
                  <button 
                    @click="toggleActive(code)"
                    class="btn btn-sm" :class="code.isActive ? 'btn-warning' : 'btn-success'"
                    :disabled="updating"
                  >
                    {{ code.isActive ? 'Vô hiệu hóa' : 'Kích hoạt' }}
                  </button>
                  <button 
                    @click="confirmDelete(code)"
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
          Hiển thị {{ rangeStart }}–{{ rangeEnd }} trong tổng {{ total }} mã giới thiệu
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
          <h3>Tạo mã giới thiệu mới</h3>
          <div class="modal-form">
            <label>Mã giới thiệu <span class="required">*</span>:</label>
            <input 
              v-model="formData.code" 
              type="text" 
              placeholder="Nhập mã giới thiệu..."
              class="modal-input"
              maxlength="50"
              style="text-transform: uppercase"
            >
            <label>Mô tả:</label>
            <textarea 
              v-model="formData.description" 
              placeholder="Nhập mô tả (tùy chọn)..."
              class="modal-textarea"
              rows="3"
            ></textarea>
            <label>Giới hạn sử dụng:</label>
            <input 
              v-model.number="formData.usageLimit" 
              type="number" 
              min="1"
              placeholder="Để trống = không giới hạn"
              class="modal-input"
            >
            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.isActive" />
              <span>Kích hoạt ngay</span>
            </label>
          </div>
          <div class="modal-actions">
            <button @click="createModal = false" class="btn btn-secondary">Hủy</button>
            <button @click="handleCreate" class="btn btn-primary" :disabled="!formData.code || formData.code.trim() === '' || creating">
              {{ creating ? 'Đang tạo...' : 'Tạo mã' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Edit Modal -->
      <div v-if="editModal" class="modal-overlay" @click="editModal = null">
        <div class="modal-content" @click.stop>
          <h3>Chỉnh sửa mã giới thiệu</h3>
          <div class="modal-form">
            <label>Mã giới thiệu <span class="required">*</span>:</label>
            <input 
              v-model="editFormData.code" 
              type="text" 
              placeholder="Nhập mã giới thiệu..."
              class="modal-input"
              maxlength="50"
              style="text-transform: uppercase"
            >
            <label>Mô tả:</label>
            <textarea 
              v-model="editFormData.description" 
              placeholder="Nhập mô tả (tùy chọn)..."
              class="modal-textarea"
              rows="3"
            ></textarea>
            <label>Giới hạn sử dụng:</label>
            <input 
              v-model.number="editFormData.usageLimit" 
              type="number" 
              min="1"
              placeholder="Để trống = không giới hạn"
              class="modal-input"
            >
            <label class="checkbox-label">
              <input type="checkbox" v-model="editFormData.isActive" />
              <span>Kích hoạt</span>
            </label>
            <div class="info-box">
              <p><strong>Đã sử dụng:</strong> {{ editModal.usedCount }} lần</p>
            </div>
          </div>
          <div class="modal-actions">
            <button @click="editModal = null" class="btn btn-secondary">Hủy</button>
            <button @click="handleEdit" class="btn btn-info" :disabled="!editFormData.code || editFormData.code.trim() === '' || updating">
              {{ updating ? 'Đang cập nhật...' : 'Cập nhật' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div v-if="codeToDelete" class="modal-overlay" @click="codeToDelete = null">
        <div class="modal-content" @click.stop>
          <h3>Xác nhận xóa</h3>
          <p>Bạn có chắc chắn muốn xóa mã giới thiệu <strong>{{ codeToDelete.code }}</strong>?</p>
          <p class="warning-text">Hành động này không thể hoàn tác!</p>
          <div class="modal-actions">
            <button @click="codeToDelete = null" class="btn btn-secondary">Hủy</button>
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
const referralCodes = ref<any[]>([])
const loading = ref(true)
const updating = ref(false)
const creating = ref(false)
const searchQuery = ref('')
const filterActive = ref<boolean | undefined>(undefined)
const currentPage = ref(1)
const totalPages = ref(1)
const total = ref(0)
const limit = ref(10)
const codeToDelete = ref<any>(null)
const createModal = ref(false)
const editModal = ref<any>(null)

const formData = ref({
  code: '',
  description: '',
  usageLimit: null as number | null,
  isActive: true
})

const editFormData = ref({
  code: '',
  description: '',
  usageLimit: null as number | null,
  isActive: true
})

// Lấy danh sách mã giới thiệu
const fetchReferralCodes = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      limit: limit.value,
      search: searchQuery.value
    }
    if (filterActive.value !== undefined) {
      params.isActive = filterActive.value.toString()
    }

    const response = await $fetch('/api/admin/referral-codes', {
      params,
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      referralCodes.value = response.data.referralCodes
      totalPages.value = response.data.totalPages
      total.value = response.data.total ?? 0
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi tải danh sách mã giới thiệu')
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
    fetchReferralCodes()
  }, 500)
}

const onLimitChange = () => {
  currentPage.value = 1
  fetchReferralCodes()
}

const rangeStart = computed(() => {
  if (total.value === 0) return 0
  return (currentPage.value - 1) * limit.value + 1
})
const rangeEnd = computed(() => Math.min(currentPage.value * limit.value, total.value))

// Đổi trang
const changePage = (page: number) => {
  currentPage.value = page
  fetchReferralCodes()
}

// Mở modal tạo mới
const openCreateModal = () => {
  formData.value = {
    code: '',
    description: '',
    usageLimit: null,
    isActive: true
  }
  createModal.value = true
}

// Tạo mã giới thiệu mới
const handleCreate = async () => {
  if (!formData.value.code || formData.value.code.trim() === '') {
    toast.error('Vui lòng nhập mã giới thiệu')
    return
  }

  creating.value = true
  try {
    const response = await $fetch('/api/admin/referral-codes', {
      method: 'POST',
      body: {
        code: formData.value.code.trim(),
        description: formData.value.description.trim(),
        usageLimit: formData.value.usageLimit && formData.value.usageLimit > 0 ? formData.value.usageLimit : null,
        isActive: formData.value.isActive
      },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success('Tạo mã giới thiệu thành công')
      createModal.value = false
      fetchReferralCodes()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi tạo mã giới thiệu')
  } finally {
    creating.value = false
  }
}

// Mở modal chỉnh sửa
const openEditModal = (code: any) => {
  editModal.value = code
  editFormData.value = {
    code: code.code,
    description: code.description || '',
    usageLimit: code.usageLimit,
    isActive: code.isActive
  }
}

// Cập nhật mã giới thiệu
const handleEdit = async () => {
  if (!editModal.value || !editFormData.value.code || editFormData.value.code.trim() === '') {
    toast.error('Vui lòng nhập mã giới thiệu')
    return
  }

  updating.value = true
  try {
    const response = await $fetch(`/api/admin/referral-codes/${editModal.value.id}`, {
      method: 'PUT',
      body: {
        code: editFormData.value.code.trim(),
        description: editFormData.value.description.trim(),
        usageLimit: editFormData.value.usageLimit && editFormData.value.usageLimit > 0 ? editFormData.value.usageLimit : null,
        isActive: editFormData.value.isActive
      },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success('Cập nhật mã giới thiệu thành công')
      editModal.value = null
      fetchReferralCodes()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi cập nhật mã giới thiệu')
  } finally {
    updating.value = false
  }
}

// Chuyển đổi trạng thái
const toggleActive = async (code: any) => {
  updating.value = true
  try {
    const response = await $fetch(`/api/admin/referral-codes/${code.id}`, {
      method: 'PUT',
      body: {
        isActive: !code.isActive
      },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success(`Đã ${!code.isActive ? 'kích hoạt' : 'vô hiệu hóa'} mã giới thiệu`)
      fetchReferralCodes()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra')
  } finally {
    updating.value = false
  }
}

// Xác nhận xóa
const confirmDelete = (code: any) => {
  codeToDelete.value = code
}

// Xóa mã giới thiệu
const handleDelete = async () => {
  if (!codeToDelete.value) return
  
  updating.value = true
  try {
    const response = await $fetch(`/api/admin/referral-codes/${codeToDelete.value.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success('Đã xóa mã giới thiệu thành công')
      codeToDelete.value = null
      fetchReferralCodes()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi xóa mã giới thiệu')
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
  fetchReferralCodes()
})

definePageMeta({
  layout: false,
  middleware: 'admin'
})
</script>

<style scoped>
.referral-codes-page {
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
  flex-wrap: wrap;
  gap: 1rem;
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
  overflow-x: auto;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  -webkit-overflow-scrolling: touch;
}

.referral-codes-table {
  width: 100%;
  min-width: 700px;
  border-collapse: collapse;
}

.referral-codes-table thead {
  background: #f8f9fa;
}

.referral-codes-table th {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #666;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.referral-codes-table td {
  padding: 1rem;
  border-top: 1px solid #e0e0e0;
}

.referral-codes-table tbody tr:hover {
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

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-badge.active {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-badge.inactive {
  background: #ffebee;
  color: #c62828;
}

.usage-count {
  font-weight: 600;
  color: #00796B;
}

.usage-limit {
  color: #666;
}

.description {
  color: #666;
  font-size: 0.875rem;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: inline-block;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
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
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.8rem;
}

.btn-primary {
  background: #00796B;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #005a4f;
}

.btn-warning {
  background: #ff9800;
  color: white;
}

.btn-warning:hover:not(:disabled) {
  background: #e68900;
}

.btn-danger {
  background: #f44336;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #d32f2f;
}

.btn-secondary {
  background: #e0e0e0;
  color: #333;
}

.btn-secondary:hover {
  background: #d0d0d0;
}

.btn-info {
  background: #2196f3;
  color: white;
}

.btn-info:hover:not(:disabled) {
  background: #1976d2;
}

.btn-success {
  background: #4caf50;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: #45a049;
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

.modal-input,
.modal-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: border-color 0.2s;
  font-family: inherit;
}

.modal-textarea {
  resize: vertical;
}

.modal-input:focus,
.modal-textarea:focus {
  outline: none;
  border-color: #00796B;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  margin-top: 0.5rem;
}

.checkbox-label input[type="checkbox"] {
  cursor: pointer;
  width: 18px;
  height: 18px;
}

.info-box {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 0.5rem;
  margin-top: 0.5rem;
}

.info-box p {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

.warning-text {
  color: #f44336;
  font-size: 0.875rem;
  margin-top: 0.5rem !important;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
}
</style>

