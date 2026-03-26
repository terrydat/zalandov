<template>
  <AdminLayout>
    <div class="transactions-page">
      <div class="page-header">
        <h2>Quản lý giao dịch</h2>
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
          <select v-model="filterType" @change="fetchTransactions" class="filter-select">
            <option value="">Tất cả loại</option>
            <option value="deposit">Nạp tiền</option>
            <option value="withdraw">Rút tiền</option>
          </select>
          <select v-model="filterStatus" @change="fetchTransactions" class="filter-select">
            <option value="">Tất cả trạng thái</option>
            <option value="pending">Chờ duyệt</option>
            <option value="approved">Đã duyệt</option>
            <option value="rejected">Từ chối</option>
            <option value="cancelled">Hủy</option>
          </select>
        </div>
      </div>

      <div class="table-container">
        <table class="transactions-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Người dùng</th>
              <th>Loại</th>
              <th>Số tiền</th>
              <th>Phương thức</th>
              <th>Trạng thái</th>
              <th>Thông tin giao dịch</th>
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
            <tr v-else-if="transactions.length === 0">
              <td colspan="9" class="empty-cell">
                Không có giao dịch nào
              </td>
            </tr>
            <tr v-else v-for="tx in transactions" :key="tx.id">
              <td>
                <code class="tx-id">{{ tx.id.substring(0, 8) }}...</code>
              </td>
              <td>
                <div class="user-info">
                  <div class="user-name">{{ tx.userName }}</div>
                  <div class="user-code">Mã: {{ tx.userReferralCode }}</div>
                </div>
              </td>
              <td>
                <span class="type-badge" :class="tx.type">
                  {{ tx.type === 'deposit' ? 'Nạp tiền' : 'Rút tiền' }}
                </span>
              </td>
              <td>
                <span class="amount">{{ formatCurrency(tx.amount) }}</span>
              </td>
              <td>
                <span class="method-badge">{{ tx.method === 'bank' ? 'Ngân hàng' : 'USDT' }}</span>
              </td>
              <td>
                <span class="status-badge" :class="tx.status">
                  {{ getStatusText(tx.status) }}
                </span>
              </td>
              <td>
                <div class="tx-info" v-if="tx.method === 'bank'">
                  <div><strong>Ngân hàng:</strong> {{ tx.transactionInfo?.bankName || 'N/A' }}</div>
                  <div><strong>Số TK:</strong> {{ tx.transactionInfo?.accountNumber || 'N/A' }}</div>
                  <div><strong>Chủ TK:</strong> {{ tx.transactionInfo?.accountHolder || 'N/A' }}</div>
                </div>
                <div class="tx-info" v-else>
                  <div><strong>Địa chỉ:</strong> {{ tx.transactionInfo?.usdtAddress?.substring(0, 20) || 'N/A' }}...</div>
                  <div><strong>Mạng:</strong> {{ tx.transactionInfo?.usdtNetwork || 'N/A' }}</div>
                </div>
              </td>
              <td>{{ formatDate(tx.createdAt) }}</td>
              <td>
                <div class="action-buttons" v-if="tx.status === 'pending'">
                  <button 
                    @click="updateTransaction(tx.id, 'approved')"
                    class="btn btn-sm btn-success"
                    :disabled="updating"
                  >
                    Duyệt
                  </button>
                  <button 
                    @click="openRejectModal(tx)"
                    class="btn btn-sm btn-danger"
                    :disabled="updating"
                  >
                    Từ chối
                  </button>
                  <button 
                    @click="openDetailModal(tx)"
                    class="btn btn-sm btn-info"
                  >
                    Chi tiết
                  </button>
                </div>
                <div v-else class="action-info">
                  <button 
                    @click="openDetailModal(tx)"
                    class="btn btn-sm btn-info"
                    style="margin-bottom: 0.5rem;"
                  >
                    Chi tiết
                  </button>
                  <div v-if="tx.processedByEmail">
                    <small>Xử lý bởi: {{ tx.processedByEmail }}</small>
                  </div>
                  <div v-if="tx.processedAt">
                    <small>{{ formatDate(tx.processedAt) }}</small>
                  </div>
                  <div v-if="tx.note" class="note-text">
                    <small><strong>Ghi chú:</strong> {{ tx.note }}</small>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination-wrap">
        <div v-if="pagination.total > 0" class="pagination-summary">
          Hiển thị {{ rangeStart }}–{{ rangeEnd }} trong tổng {{ pagination.total }} giao dịch
        </div>
        <div v-if="pagination.totalPages > 1" class="pagination">
          <button 
            @click="changePage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="pagination-btn"
          >
            Trước
          </button>
          <span class="page-info">
            Trang {{ currentPage }} / {{ pagination.totalPages }}
          </span>
          <button 
            @click="changePage(currentPage + 1)"
            :disabled="currentPage === pagination.totalPages"
            class="pagination-btn"
          >
            Sau
          </button>
        </div>
      </div>

      <!-- Detail Modal -->
      <div v-if="transactionDetail" class="modal-overlay" @click="transactionDetail = null">
        <div class="modal-content detail-modal" @click.stop>
          <div class="modal-header">
            <h3>Chi tiết giao dịch</h3>
            <button @click="transactionDetail = null" class="close-btn">×</button>
          </div>
          <div class="detail-content">
            <div class="detail-row">
              <strong>ID giao dịch:</strong>
              <div class="detail-value-with-copy">
                <code>{{ transactionDetail.id }}</code>
                <button @click="copyToClipboard(transactionDetail.id, 'ID')" class="copy-btn" title="Copy ID">
                  📋
                </button>
              </div>
            </div>
            <div class="detail-row">
              <strong>Người dùng:</strong>
              <span>{{ transactionDetail.userName }}</span>
            </div>
            <div class="detail-row">
              <strong>Mã giới thiệu:</strong>
              <span>{{ transactionDetail.userReferralCode }}</span>
            </div>
            <div class="detail-row">
              <strong>Loại giao dịch:</strong>
              <span class="type-badge" :class="transactionDetail.type">
                {{ transactionDetail.type === 'deposit' ? 'Nạp tiền' : 'Rút tiền' }}
              </span>
            </div>
            <div class="detail-row">
              <strong>Số tiền:</strong>
              <span class="amount">{{ formatCurrency(transactionDetail.amount) }}</span>
            </div>
            <div class="detail-row">
              <strong>Phương thức:</strong>
              <span class="method-badge">{{ transactionDetail.method === 'bank' ? 'Ngân hàng' : 'USDT' }}</span>
            </div>
            <div class="detail-row">
              <strong>Trạng thái:</strong>
              <span class="status-badge" :class="transactionDetail.status">
                {{ getStatusText(transactionDetail.status) }}
              </span>
            </div>
            
            <!-- Bank Info -->
            <div v-if="transactionDetail.method === 'bank'" class="detail-section">
              <h4>Thông tin ngân hàng</h4>
              <div class="detail-row">
                <strong>Ngân hàng:</strong>
                <span>{{ transactionDetail.transactionInfo?.bankName || 'N/A' }}</span>
              </div>
              <div class="detail-row">
                <strong>Số tài khoản:</strong>
                <div class="detail-value-with-copy">
                  <span>{{ transactionDetail.transactionInfo?.accountNumber || 'N/A' }}</span>
                  <button 
                    v-if="transactionDetail.transactionInfo?.accountNumber"
                    @click="copyToClipboard(transactionDetail.transactionInfo.accountNumber, 'Số tài khoản')" 
                    class="copy-btn" 
                    title="Copy số tài khoản"
                  >
                    📋
                  </button>
                </div>
              </div>
              <div class="detail-row">
                <strong>Chủ tài khoản:</strong>
                <div class="detail-value-with-copy">
                  <span>{{ transactionDetail.transactionInfo?.accountHolder || 'N/A' }}</span>
                  <button 
                    v-if="transactionDetail.transactionInfo?.accountHolder"
                    @click="copyToClipboard(transactionDetail.transactionInfo.accountHolder, 'Chủ tài khoản')" 
                    class="copy-btn" 
                    title="Copy tên chủ tài khoản"
                  >
                    📋
                  </button>
                </div>
              </div>
              <div class="detail-row" v-if="transactionDetail.transactionInfo?.bankBranch">
                <strong>Chi nhánh:</strong>
                <span>{{ transactionDetail.transactionInfo.bankBranch }}</span>
              </div>
            </div>
            
            <!-- USDT Info -->
            <div v-else class="detail-section">
              <h4>Thông tin ví USDT</h4>
              <div class="detail-row">
                <strong>Địa chỉ ví:</strong>
                <div class="detail-value-with-copy">
                  <code class="address-code">{{ transactionDetail.transactionInfo?.usdtAddress || 'N/A' }}</code>
                  <button 
                    v-if="transactionDetail.transactionInfo?.usdtAddress"
                    @click="copyToClipboard(transactionDetail.transactionInfo.usdtAddress, 'Địa chỉ ví')" 
                    class="copy-btn" 
                    title="Copy địa chỉ ví"
                  >
                    📋
                  </button>
                </div>
              </div>
              <div class="detail-row">
                <strong>Mạng:</strong>
                <span>{{ transactionDetail.transactionInfo?.usdtNetwork || 'N/A' }}</span>
              </div>
            </div>
            
            <div class="detail-row">
              <strong>Ngày tạo:</strong>
              <span>{{ formatDate(transactionDetail.createdAt) }}</span>
            </div>
            <div class="detail-row" v-if="transactionDetail.processedAt">
              <strong>Ngày xử lý:</strong>
              <span>{{ formatDate(transactionDetail.processedAt) }}</span>
            </div>
            <div class="detail-row" v-if="transactionDetail.processedByEmail">
              <strong>Xử lý bởi:</strong>
              <span>{{ transactionDetail.processedByEmail }}</span>
            </div>
            <div class="detail-row" v-if="transactionDetail.note">
              <strong>Ghi chú:</strong>
              <div class="note-box">{{ transactionDetail.note }}</div>
            </div>
          </div>
          <div class="modal-actions">
            <button @click="transactionDetail = null" class="btn btn-secondary">Đóng</button>
          </div>
        </div>
      </div>

      <!-- Reject Modal -->
      <div v-if="transactionToReject" class="modal-overlay" @click="transactionToReject = null">
        <div class="modal-content" @click.stop>
          <h3>Từ chối giao dịch</h3>
          <div class="modal-form">
            <label>Lý do từ chối:</label>
            <textarea 
              v-model="rejectNote"
              placeholder="Nhập lý do từ chối..."
              class="modal-textarea"
              rows="4"
            ></textarea>
          </div>
          <div class="modal-actions">
            <button @click="transactionToReject = null" class="btn btn-secondary">Hủy</button>
            <button @click="handleReject" class="btn btn-danger" :disabled="updating">
              {{ updating ? 'Đang xử lý...' : 'Từ chối' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
const toast = useToast()
const transactions = ref<any[]>([])
const loading = ref(true)
const updating = ref(false)
const currentPage = ref(1)
const limit = ref(10)
const filterType = ref('')
const filterStatus = ref('')
const pagination = ref({ page: 1, limit: 10, total: 0, totalPages: 1 })
const transactionToReject = ref<any>(null)
const rejectNote = ref('')
const transactionDetail = ref<any>(null)

const fetchTransactions = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      limit: limit.value
    }
    if (filterType.value) params.type = filterType.value
    if (filterStatus.value) params.status = filterStatus.value

    const response = await $fetch('/api/admin/transactions', {
      params,
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      transactions.value = response.data.transactions
      pagination.value = response.data.pagination
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi tải danh sách giao dịch')
  } finally {
    loading.value = false
  }
}

const changePage = (page: number) => {
  currentPage.value = page
  fetchTransactions()
}

const onLimitChange = () => {
  currentPage.value = 1
  fetchTransactions()
}

const rangeStart = computed(() => {
  if (pagination.value.total === 0) return 0
  return (currentPage.value - 1) * limit.value + 1
})
const rangeEnd = computed(() => Math.min(currentPage.value * limit.value, pagination.value.total))

const updateTransaction = async (id: string, status: string) => {
  updating.value = true
  try {
    const response = await $fetch(`/api/admin/transactions/${id}`, {
      method: 'PUT',
      body: { status },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success('Cập nhật trạng thái giao dịch thành công')
      fetchTransactions()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi cập nhật giao dịch')
  } finally {
    updating.value = false
  }
}

const openRejectModal = (tx: any) => {
  transactionToReject.value = tx
  rejectNote.value = ''
}

const openDetailModal = (tx: any) => {
  transactionDetail.value = tx
}

const copyToClipboard = async (text: string, label: string) => {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(`Đã copy ${label}!`)
  } catch (error) {
    // Fallback for older browsers
    const textArea = document.createElement('textarea')
    textArea.value = text
    textArea.style.position = 'fixed'
    textArea.style.left = '-999999px'
    document.body.appendChild(textArea)
    textArea.select()
    try {
      document.execCommand('copy')
      toast.success(`Đã copy ${label}!`)
    } catch (err) {
      toast.error('Không thể copy vào clipboard')
    }
    document.body.removeChild(textArea)
  }
}

const handleReject = async () => {
  if (!transactionToReject.value) return
  
  updating.value = true
  try {
    const response = await $fetch(`/api/admin/transactions/${transactionToReject.value.id}`, {
      method: 'PUT',
      body: { 
        status: 'rejected',
        note: rejectNote.value
      },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success('Đã từ chối giao dịch')
      transactionToReject.value = null
      rejectNote.value = ''
      fetchTransactions()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi từ chối giao dịch')
  } finally {
    updating.value = false
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatCurrency = (amount: number) => {
  return '$' + new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'Chờ duyệt',
    approved: 'Đã duyệt',
    rejected: 'Từ chối',
    cancelled: 'Hủy'
  }
  return statusMap[status] || status
}

onMounted(() => {
  fetchTransactions()
})

definePageMeta({
  layout: false,
  middleware: 'admin'
})
</script>

<style scoped>
.transactions-page {
  max-width: 1600px;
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

.filter-select {
  padding: 0.75rem 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 0.9rem;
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

.transactions-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1200px;
}

.transactions-table thead {
  background: #f8f9fa;
}

.transactions-table th {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #666;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.transactions-table td {
  padding: 1rem;
  border-top: 1px solid #e0e0e0;
}

.transactions-table tbody tr:hover {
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

.tx-id {
  background: #f0f0f0;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-family: monospace;
  font-size: 0.75rem;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.user-name {
  font-weight: 500;
}

.user-code {
  font-size: 0.75rem;
  color: #666;
}

.type-badge,
.status-badge,
.method-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.type-badge.deposit {
  background: #e8f5e9;
  color: #2e7d32;
}

.type-badge.withdraw {
  background: #fff3e0;
  color: #ef6c00;
}

.status-badge.pending {
  background: #fff3e0;
  color: #f57c00;
}

.status-badge.approved {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-badge.rejected {
  background: #ffebee;
  color: #c62828;
}

.status-badge.cancelled {
  background: #f3e5f5;
  color: #7b1fa2;
}

.method-badge {
  background: #e3f2fd;
  color: #1565c0;
}

.amount {
  font-weight: 600;
  font-size: 1rem;
}

.tx-info {
  font-size: 0.75rem;
  line-height: 1.5;
}

.tx-info div {
  margin-bottom: 0.25rem;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
  flex-direction: column;
}

.action-info {
  font-size: 0.75rem;
  color: #666;
}

.note-text {
  margin-top: 0.5rem;
  padding: 0.5rem;
  background: #f5f5f5;
  border-radius: 0.25rem;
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

.btn-secondary {
  background: #e0e0e0;
  color: #333;
}

.btn-secondary:hover {
  background: #d0d0d0;
}

.btn-info {
  background: #2196F3;
  color: white;
}

.btn-info:hover:not(:disabled) {
  background: #1976D2;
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
  margin-top: 1.5rem;
  padding: 1.5rem;
  background: white;
  border-radius: 1rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.pagination-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  background: #f5f5f5;
  border-color: #00796B;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info,
.pagination-info {
  font-weight: 500;
  color: #666;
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
}

.modal-content h3 {
  margin: 0 0 1.5rem 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.modal-form {
  margin-bottom: 1.5rem;
}

.modal-form label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #333;
}

.modal-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: border-color 0.2s;
  font-family: inherit;
  resize: vertical;
  box-sizing: border-box;
}

.modal-textarea:focus {
  outline: none;
  border-color: #00796B;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

/* Detail Modal */
.detail-modal {
  max-width: 600px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e0e0e0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 2rem;
  line-height: 1;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #333;
}

.detail-content {
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 0.5rem;
}

.detail-section {
  margin: 1.5rem 0;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 0.5rem;
}

.detail-section h4 {
  margin: 0 0 1rem 0;
  font-size: 1rem;
  font-weight: 600;
  color: #333;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f0f0f0;
  gap: 1rem;
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-row strong {
  min-width: 140px;
  color: #666;
  font-weight: 500;
}

.detail-value-with-copy {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
}

.address-code {
  background: #f0f0f0;
  padding: 0.5rem;
  border-radius: 0.25rem;
  font-family: monospace;
  font-size: 0.875rem;
  word-break: break-all;
  flex: 1;
}

.copy-btn {
  background: #00796B;
  color: white;
  border: none;
  padding: 0.375rem 0.75rem;
  border-radius: 0.25rem;
  cursor: pointer;
  font-size: 0.875rem;
  transition: background 0.2s;
  flex-shrink: 0;
}

.copy-btn:hover {
  background: #00564d;
}

.note-box {
  padding: 0.75rem;
  background: #fff3e0;
  border-radius: 0.25rem;
  border-left: 3px solid #f57c00;
  margin-top: 0.5rem;
}

@media (max-width: 768px) {
  .transactions-page {
    padding: 0;
  }

  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
    padding: 1rem 1.25rem;
  }

  .page-header h2 {
    font-size: 1.25rem;
  }

  .header-actions {
    flex-direction: column;
    gap: 0.75rem;
  }

  .filter-select {
    width: 100%;
    min-width: 0;
  }
}
</style>

