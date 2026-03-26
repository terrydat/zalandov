<template>
  <AdminLayout>
    <div class="events-page">
      <div class="page-header">
        <h2>Quản lý sự kiện</h2>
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
            + Thêm sự kiện mới
          </button>
        </div>
      </div>

      <div class="table-container">
        <table class="events-table">
          <thead>
            <tr>
              <th>Ảnh</th>
              <th>Tiêu đề</th>
              <th>Ngày tạo</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="4" class="loading-cell">
                <div class="loading-spinner"></div>
                <span>Đang tải...</span>
              </td>
            </tr>
            <tr v-else-if="events.length === 0">
              <td colspan="4" class="empty-cell">
                Chưa có sự kiện nào
              </td>
            </tr>
            <tr v-else v-for="event in events" :key="event.id">
              <td>
                <img 
                  :src="event.image" 
                  :alt="event.title"
                  class="event-image"
                  @error="handleImageError"
                />
              </td>
              <td><strong>{{ event.title }}</strong></td>
              <td>{{ formatDate(event.createdAt) }}</td>
              <td>
                <div class="action-buttons">
                  <button 
                    @click="openEditModal(event)"
                    class="btn btn-sm btn-info"
                    :disabled="updating"
                  >
                    Chỉnh sửa
                  </button>
                  <button 
                    @click="confirmDelete(event)"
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
          Hiển thị {{ rangeStart }}–{{ rangeEnd }} trong tổng {{ total }} sự kiện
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
          <h3>Thêm sự kiện mới</h3>
          <div class="modal-form">
            <label>Tiêu đề sự kiện <span class="required">*</span>:</label>
            <input 
              v-model="formData.title" 
              type="text" 
              placeholder="VD: Sự kiện khuyến mãi lớn"
              class="modal-input"
            >
            <label>Ảnh sự kiện <span class="required">*</span>:</label>
            <div class="upload-section">
              <input 
                ref="createFileInput"
                type="file" 
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                @change="handleImageUpload($event, 'create')"
                class="file-input"
              >
              <button 
                type="button"
                @click="createFileInput?.click()"
                class="btn btn-secondary btn-upload"
                :disabled="uploading"
              >
                {{ uploading ? 'Đang upload...' : 'Chọn ảnh' }}
              </button>
            </div>
            <div v-if="formData.image" class="image-preview">
              <img :src="formData.image" alt="Preview" @error="handlePreviewError" />
              <button 
                type="button"
                @click="formData.image = ''"
                class="btn-remove-image"
                title="Xóa ảnh"
              >
                ×
              </button>
            </div>
          </div>
          <div class="modal-actions">
            <button @click="createModal = false" class="btn btn-secondary">Hủy</button>
            <button @click="handleCreate" class="btn btn-primary" :disabled="!isFormValid || creating">
              {{ creating ? 'Đang tạo...' : 'Tạo sự kiện' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Edit Modal -->
      <div v-if="editModal" class="modal-overlay" @click="editModal = null">
        <div class="modal-content" @click.stop>
          <h3>Chỉnh sửa sự kiện</h3>
          <div class="modal-form">
            <label>Tiêu đề sự kiện <span class="required">*</span>:</label>
            <input 
              v-model="editFormData.title" 
              type="text" 
              placeholder="VD: Sự kiện khuyến mãi lớn"
              class="modal-input"
            >
            <label>Ảnh sự kiện <span class="required">*</span>:</label>
            <div class="upload-section">
              <input 
                ref="editFileInput"
                type="file" 
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                @change="handleImageUpload($event, 'edit')"
                class="file-input"
              >
              <button 
                type="button"
                @click="editFileInput?.click()"
                class="btn btn-secondary btn-upload"
                :disabled="uploading"
              >
                {{ uploading ? 'Đang upload...' : 'Chọn ảnh' }}
              </button>
            </div>
            <div v-if="editFormData.image" class="image-preview">
              <img :src="editFormData.image" alt="Preview" @error="handlePreviewError" />
              <button 
                type="button"
                @click="editFormData.image = ''"
                class="btn-remove-image"
                title="Xóa ảnh"
              >
                ×
              </button>
            </div>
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
      <div v-if="eventToDelete" class="modal-overlay" @click="eventToDelete = null">
        <div class="modal-content" @click.stop>
          <h3>Xác nhận xóa</h3>
          <p>Bạn có chắc chắn muốn xóa sự kiện <strong>{{ eventToDelete.title }}</strong>?</p>
          <p class="warning-text">Hành động này không thể hoàn tác!</p>
          <div class="modal-actions">
            <button @click="eventToDelete = null" class="btn btn-secondary">Hủy</button>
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
const events = ref<any[]>([])
const loading = ref(true)
const currentPage = ref(1)
const totalPages = ref(1)
const total = ref(0)
const limit = ref(10)
const creating = ref(false)
const updating = ref(false)
const uploading = ref(false)
const createModal = ref(false)
const editModal = ref<any>(null)
const eventToDelete = ref<any>(null)
const createFileInput = ref<HTMLInputElement | null>(null)
const editFileInput = ref<HTMLInputElement | null>(null)

const formData = ref({
  title: '',
  image: ''
})

const editFormData = ref({
  title: '',
  image: ''
})

const isFormValid = computed(() => {
  return formData.value.title.trim() !== '' &&
         formData.value.image.trim() !== ''
})

const isEditFormValid = computed(() => {
  return editFormData.value.title.trim() !== '' &&
         editFormData.value.image.trim() !== ''
})

// Lấy danh sách sự kiện (có phân trang)
const fetchEvents = async () => {
  loading.value = true
  try {
    const response = await $fetch('/api/admin/events', {
      params: { page: currentPage.value, limit: limit.value },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      events.value = response.data
      if (response.pagination) {
        totalPages.value = response.pagination.totalPages
        total.value = response.pagination.total
      }
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi tải danh sách sự kiện')
  } finally {
    loading.value = false
  }
}

const onLimitChange = () => {
  currentPage.value = 1
  fetchEvents()
}

const changePage = (page: number) => {
  currentPage.value = page
  fetchEvents()
}

const rangeStart = computed(() => {
  if (total.value === 0) return 0
  return (currentPage.value - 1) * limit.value + 1
})
const rangeEnd = computed(() => Math.min(currentPage.value * limit.value, total.value))

// Mở modal tạo mới
const openCreateModal = () => {
  formData.value = {
    title: '',
    image: ''
  }
  createModal.value = true
}

// Tạo sự kiện mới
const handleCreate = async () => {
  if (!isFormValid.value) {
    toast.error('Vui lòng điền đầy đủ thông tin')
    return
  }

  creating.value = true
  try {
    const response = await $fetch('/api/admin/events', {
      method: 'POST',
      body: {
        title: formData.value.title.trim(),
        image: formData.value.image.trim()
      },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success('Tạo sự kiện thành công')
      createModal.value = false
      fetchEvents()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi tạo sự kiện')
  } finally {
    creating.value = false
  }
}

// Mở modal chỉnh sửa
const openEditModal = (event: any) => {
  editModal.value = event
  editFormData.value = {
    title: event.title,
    image: event.image
  }
}

// Cập nhật sự kiện
const handleEdit = async () => {
  if (!editModal.value || !isEditFormValid.value) {
    toast.error('Vui lòng điền đầy đủ thông tin')
    return
  }

  updating.value = true
  try {
    const response = await $fetch(`/api/admin/events/${editModal.value.id}`, {
      method: 'PUT',
      body: {
        title: editFormData.value.title.trim(),
        image: editFormData.value.image.trim()
      },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success('Cập nhật sự kiện thành công')
      editModal.value = null
      fetchEvents()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi cập nhật sự kiện')
  } finally {
    updating.value = false
  }
}

// Xác nhận xóa
const confirmDelete = (event: any) => {
  eventToDelete.value = event
}

// Xóa sự kiện
const handleDelete = async () => {
  if (!eventToDelete.value) return
  
  updating.value = true
  try {
    const response = await $fetch(`/api/admin/events/${eventToDelete.value.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success('Đã xóa sự kiện thành công')
      eventToDelete.value = null
      fetchEvents()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi xóa sự kiện')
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

// Xử lý lỗi ảnh
const handleImageError = (event: any) => {
  event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2UwZTBlMCIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg=='
}

// Xử lý lỗi preview
const handlePreviewError = () => {
  // Không hiển thị preview nếu ảnh lỗi
}

// Upload ảnh
const handleImageUpload = async (event: Event, mode: 'create' | 'edit') => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (!file) return

  // Kiểm tra kích thước (5MB)
  if (file.size > 5 * 1024 * 1024) {
    toast.error('File ảnh quá lớn. Kích thước tối đa là 5MB')
    target.value = ''
    return
  }

  // Kiểm tra định dạng
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    toast.error('Chỉ chấp nhận file ảnh (JPEG, PNG, GIF, WebP)')
    target.value = ''
    return
  }

  uploading.value = true
  try {
    // Tạo FormData
    const uploadFormData = new FormData()
    uploadFormData.append('image', file)

    // Upload file
    const response = await $fetch('/api/admin/upload', {
      method: 'POST',
      body: uploadFormData,
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })

    if (response.success && response.data?.url) {
      // Cập nhật URL vào form
      if (mode === 'create') {
        formData.value.image = response.data.url
      } else {
        editFormData.value.image = response.data.url
      }
      toast.success('Upload ảnh thành công')
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi upload ảnh')
  } finally {
    uploading.value = false
    // Reset input để có thể chọn lại file cùng tên
    target.value = ''
  }
}

onMounted(() => {
  fetchEvents()
})

definePageMeta({
  layout: false,
  middleware: 'admin'
})
</script>

<style scoped>
.events-page {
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

.events-table {
  width: 100%;
  min-width: 700px;
  border-collapse: collapse;
}

.events-table thead {
  background: #f8f9fa;
}

.events-table th {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #666;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.events-table td {
  padding: 1rem;
  border-top: 1px solid #e0e0e0;
}

.events-table tbody tr:hover {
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

.event-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 0.5rem;
  border: 1px solid #e0e0e0;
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
  box-sizing: border-box;
}

.modal-input:focus {
  outline: none;
  border-color: #00796B;
}

.upload-section {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.file-input {
  display: none;
}

.btn-upload {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}

.image-preview {
  margin-top: 0.5rem;
  position: relative;
  display: inline-block;
}

.image-preview img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 0.5rem;
  border: 1px solid #e0e0e0;
  display: block;
}

.btn-remove-image {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f44336;
  color: white;
  border: none;
  cursor: pointer;
  font-size: 20px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: all 0.2s;
}

.btn-remove-image:hover {
  background: #d32f2f;
  transform: scale(1.1);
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

