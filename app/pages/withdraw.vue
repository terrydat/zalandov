<template>
  <UserLayout hide-header>
    <div class="withdraw-container">
      <!-- Header with Back Button and Logo -->
      <div class="withdraw-header">
        <button class="back-button" @click="goBack">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </button>
        <div class="header-logo">
          <img src="~/assets/images/logo.png" alt="logo" class="logo-icon">
          <div class="header-logo-text">
            <span class="logo-main">zalando</span>
            <span class="logo-sub">outlet</span>
          </div>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="withdraw-content">
        <div class="center-withdraw-section">
          <!-- Title -->
          <div class="withdraw-title">Rút tiền</div>

          <!-- Balance Display -->
          <div class="balance-card">
            <div class="balance-label">Số dư khả dụng</div>
            <div class="balance-value">{{ formatCurrency(balance) }}</div>
          </div>

          <!-- Withdraw Form -->
          <div v-if="hasLinkedWallet" class="withdraw-form-container">
            <form class="withdraw-form" @submit.prevent="handleWithdraw">
              <div class="form-group">
                <label>Chọn phương thức rút tiền *</label>
                <select v-model="withdrawForm.method" required @change="updateTransactionInfo">
                  <option value="">-- Chọn phương thức --</option>
                  <option v-if="walletInfo.bankAccount" value="bank">
                    Ngân hàng
                  </option>
                  <option v-if="walletInfo.usdtWallet" value="usdt">
                    USDT ({{ walletInfo.usdtWallet?.network }})
                  </option>
                </select>
              </div>

              <!-- Display Selected Wallet Info -->
              <div v-if="withdrawForm.method && selectedWalletInfo" class="wallet-info-card">
                <div class="wallet-info-header">
                  <svg v-if="withdrawForm.method === 'bank'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                    <line x1="1" y1="10" x2="23" y2="10"/>
                  </svg>
                  <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="2" x2="12" y2="22"/>
                    <line x1="2" y1="12" x2="22" y2="12"/>
                  </svg>
                  <span>{{ withdrawForm.method === 'bank' ? 'Thông tin ngân hàng' : 'Thông tin ví USDT' }}</span>
                </div>
                <div class="wallet-info-body">
                  <template v-if="withdrawForm.method === 'bank' && walletInfo.bankAccount">
                    <div class="info-row">
                      <span class="info-label">Ngân hàng:</span>
                      <span class="info-value">{{ walletInfo.bankAccount.bankName }}</span>
                    </div>
                    <div class="info-row">
                      <span class="info-label">Số tài khoản:</span>
                      <span class="info-value">{{ maskAccountNumber(walletInfo.bankAccount.accountNumber) }}</span>
                    </div>
                    <div class="info-row">
                      <span class="info-label">Chủ tài khoản:</span>
                      <span class="info-value">{{ walletInfo.bankAccount.accountHolder }}</span>
                    </div>
                  </template>
                  <template v-else-if="withdrawForm.method === 'usdt' && walletInfo.usdtWallet">
                    <div class="info-row">
                      <span class="info-label">Mạng:</span>
                      <span class="info-value network-badge">{{ walletInfo.usdtWallet.network }}</span>
                    </div>
                    <div class="info-row">
                      <span class="info-label">Địa chỉ ví:</span>
                      <span class="info-value address-text">{{ walletInfo.usdtWallet.address }}</span>
                    </div>
                  </template>
                </div>
              </div>

              <div class="form-group">
                <label>Số tiền rút ($) *</label>
                <input 
                  v-model.number="withdrawForm.amount" 
                  type="number" 
                  step="1"
                  placeholder="Nhập số tiền muốn rút"
                  required
                  :disabled="!withdrawForm.method"
                >
              </div>

              <button 
                type="submit" 
                class="submit-button" 
                :disabled="isSubmitting || !withdrawForm.method || !withdrawForm.amount"
              >
                {{ isSubmitting ? 'Đang xử lý...' : 'Gửi yêu cầu rút tiền' }}
              </button>
            </form>
          </div>

          <!-- No Wallet Linked Message -->
          <div v-else class="no-wallet-message">
            <div class="message-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
              </svg>
            </div>
            <div class="message-text">Bạn chưa liên kết ví</div>
            <div class="message-subtext">Vui lòng liên kết tài khoản ngân hàng hoặc ví USDT để rút tiền</div>
            <button class="link-wallet-button" @click="navigateToWallet">
              Liên kết ví ngay
            </button>
          </div>

          <!-- Transaction History -->
          <div v-if="hasLinkedWallet" class="transaction-history">
            <div class="history-header">
              <span class="history-title">Lịch sử giao dịch</span>
              <button class="refresh-button" @click="loadTransactions" :disabled="isLoadingTransactions">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="23 4 23 10 17 10"/>
                  <polyline points="1 20 1 14 7 14"/>
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                </svg>
              </button>
            </div>
            <div v-if="isLoadingTransactions" class="loading-state">
              <div class="spinner"></div>
              <span>Đang tải...</span>
            </div>
            <div v-else-if="transactions.length === 0" class="empty-state">
              <span>Chưa có giao dịch nào</span>
            </div>
            <div v-else class="transactions-list">
              <div 
                v-for="tx in transactions" 
                :key="tx.id" 
                class="transaction-item"
                :class="{
                  'transaction-deposit': tx.type === 'deposit',
                  'transaction-withdraw': tx.type === 'withdraw',
                  'transaction-pending': tx.status === 'pending',
                  'transaction-approved': tx.status === 'approved',
                  'transaction-rejected': tx.status === 'rejected'
                }"
              >
                <div class="transaction-icon">
                  <svg v-if="tx.type === 'deposit'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 12 20 22 4 22 4 12"/>
                    <rect x="12" y="2" width="8" height="10" rx="1"/>
                  </svg>
                  <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="22 17 22 7 12 2 2 7 2 17 12 22 22 17"/>
                    <polyline points="12 22 12 12"/>
                  </svg>
                </div>
                <div class="transaction-details">
                  <div class="transaction-main">
                    <span class="transaction-type">{{ tx.type === 'deposit' ? 'Nạp tiền' : 'Rút tiền' }}</span>
                    <span class="transaction-amount" :class="tx.type === 'deposit' ? 'amount-positive' : 'amount-negative'">
                      {{ tx.type === 'deposit' ? '+' : '-' }}{{ formatCurrency(tx.amount) }}
                    </span>
                  </div>
                  <div class="transaction-meta">
                    <span class="transaction-method">{{ tx.method === 'bank' ? 'Ngân hàng' : 'USDT' }}</span>
                    <span class="transaction-status" :class="`status-${tx.status}`">
                      {{ getStatusText(tx.status) }}
                    </span>
                  </div>
                  <div class="transaction-date">
                    {{ formatDate(tx.createdAt) }}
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
const toast = useToast()
const router = useRouter()

const balance = ref(0)
const isLoadingTransactions = ref(false)
const isSubmitting = ref(false)
const hasLinkedWallet = ref(false)

interface WalletInfo {
  bankAccount: {
    bankName: string
    accountNumber: string
    accountHolder: string
    branch?: string
  } | null
  usdtWallet: {
    address: string
    network: string
  } | null
}

const walletInfo = ref<WalletInfo>({
  bankAccount: null,
  usdtWallet: null
})

const withdrawForm = ref({
  method: '' as 'bank' | 'usdt' | '',
  amount: null as number | null
})

interface Transaction {
  id: string
  type: 'deposit' | 'withdraw'
  amount: number
  method: 'bank' | 'usdt'
  status: 'pending' | 'approved' | 'rejected' | 'cancelled'
  createdAt: string
  updatedAt: string
}

const transactions = ref<Transaction[]>([])

// Computed để xác định wallet được chọn
const selectedWalletInfo = computed(() => {
  if (!withdrawForm.value.method) return null
  if (withdrawForm.value.method === 'bank') {
    return walletInfo.value.bankAccount
  } else {
    return walletInfo.value.usdtWallet
  }
})

// Load balance
const loadBalance = async () => {
  try {
    const response = await $fetch('/api/user/balance', {
      method: 'GET'
    })
    
    if (response.success && response.data) {
      balance.value = response.data.balance || 0
    }
  } catch (error: any) {
    console.error('Lỗi khi load số dư:', error)
    if (error.statusCode === 401) {
      await navigateTo('/login')
    }
  }
}

// Load wallet info
const loadWalletInfo = async () => {
  try {
    const response = await $fetch('/api/user/wallet', {
      method: 'GET'
    })
    
    if (response.success && response.data) {
      walletInfo.value = response.data
      hasLinkedWallet.value = !!(response.data.bankAccount || response.data.usdtWallet)
      
      // Nếu chưa liên kết ví, redirect sau 2 giây
      if (!hasLinkedWallet.value) {
        setTimeout(() => {
          navigateTo('/wallet')
        }, 2000)
      }
    }
  } catch (error: any) {
    console.error('Lỗi khi load thông tin wallet:', error)
    if (error.statusCode === 401) {
      await navigateTo('/login')
    }
  }
}

// Load transactions
const loadTransactions = async () => {
  isLoadingTransactions.value = true
  try {
    const response = await $fetch('/api/user/transactions', {
      method: 'GET',
      query: {
        limit: 50
      }
    })
    
    if (response.success && response.data) {
      transactions.value = response.data.transactions || []
    }
  } catch (error: any) {
    console.error('Lỗi khi load lịch sử giao dịch:', error)
  } finally {
    isLoadingTransactions.value = false
  }
}

// Update transaction info when method changes
const updateTransactionInfo = () => {
  // Reset amount khi đổi method
  withdrawForm.value.amount = null
}

// Handle withdraw
const handleWithdraw = async () => {
  if (!withdrawForm.value.method || !withdrawForm.value.amount) {
    toast.error('Vui lòng điền đầy đủ thông tin')
    return
  }

  if (withdrawForm.value.amount > balance.value) {
    toast.error('Số dư không đủ')
    return
  }

  isSubmitting.value = true
  try {
    const response = await $fetch('/api/user/withdraw', {
      method: 'POST',
      body: {
        amount: withdrawForm.value.amount,
        method: withdrawForm.value.method
      }
    })

    if (response.success) {
      toast.success(response.message || 'Yêu cầu rút tiền đã được gửi')
      // Reset form
      withdrawForm.value = {
        method: '',
        amount: null
      }
      // Reload balance and transactions
      await loadBalance()
      await loadTransactions()
    }
  } catch (error: any) {
    console.error('Lỗi khi rút tiền:', error)
    toast.error(error.data?.message || 'Có lỗi xảy ra khi rút tiền')
  } finally {
    isSubmitting.value = false
  }
}

// Navigate to wallet
const navigateToWallet = () => {
  navigateTo('/wallet')
}

// Go back
const goBack = () => {
  router.back()
}

// Format currency
const formatCurrency = (amount: number): string => {
  return '$' + new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

// Format date
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

// Mask account number
const maskAccountNumber = (accountNumber: string): string => {
  if (!accountNumber || accountNumber.length <= 4) {
    return '*'.repeat(accountNumber?.length || 0)
  }
  const lastFour = accountNumber.slice(-4)
  return '*'.repeat(accountNumber.length - 4) + lastFour
}

// Get status text
const getStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    pending: 'Chờ duyệt',
    approved: 'Đã duyệt',
    rejected: 'Từ chối',
    cancelled: 'Đã hủy'
  }
  return statusMap[status] || status
}

// Load data on mount
onMounted(async () => {
  await loadWalletInfo()
  await loadBalance()
  if (hasLinkedWallet.value) {
    await loadTransactions()
  }
})

definePageMeta({
  layout: false
})
</script>

<style scoped>
.withdraw-container {
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
}

/* Header */
.withdraw-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #00796B;
  position: sticky;
  top: 0;
  z-index: 10;
  opacity: 0.8;
}

.back-button {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.3s;
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.2);
}

.header-logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-icon {
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.header-logo-text {
  display: flex;
  flex-direction: column;
}

.logo-main {
  font-size: 14px;
  font-weight: 600;
  color: white;
}

.logo-sub {
  font-size: 10px;
  color: white;
  opacity: 0.8;
}

/* Content */
.withdraw-content {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  position: relative;
  min-height: calc(100vh - 120px);
  padding: 20px 16px;
}

.center-withdraw-section {
  position: relative;
  width: 100%;
  max-width: 420px;
  background: linear-gradient(135deg, #00796B 0%, #00695c 100%);
  border-radius: 20px;
  padding: 32px 24px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  z-index: 2;
  opacity: 0.8;
  backdrop-filter: blur(10px);
}

.withdraw-title {
  font-size: 24px;
  font-weight: 600;
  color: white;
  text-align: center;
  margin-bottom: 24px;
}

/* Balance Card */
.balance-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
  text-align: center;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.balance-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 8px;
}

.balance-value {
  font-size: 28px;
  font-weight: 700;
  color: #ffd700;
}

/* No Wallet Message */
.no-wallet-message {
  text-align: center;
  padding: 40px 20px;
}

.message-icon {
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 16px;
  display: flex;
  justify-content: center;
}

.message-text {
  font-size: 18px;
  font-weight: 600;
  color: white;
  margin-bottom: 8px;
}

.message-subtext {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 24px;
}

.link-wallet-button {
  padding: 12px 24px;
  background: rgba(255, 215, 0, 0.2);
  border: 1px solid rgba(255, 215, 0, 0.4);
  border-radius: 8px;
  color: #ffd700;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.link-wallet-button:hover {
  background: rgba(255, 215, 0, 0.3);
  border-color: rgba(255, 215, 0, 0.6);
}

/* Form */
.withdraw-form-container {
  margin-bottom: 24px;
}

.withdraw-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  color: white;
  font-weight: 500;
}

.form-group input,
.form-group select {
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 14px;
  transition: all 0.3s;
}

.form-group input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: rgba(255, 255, 255, 0.4);
  background: rgba(255, 255, 255, 0.15);
}

.form-group select {
  cursor: pointer;
}

.form-group select option {
  background: #00796B;
  color: white;
}

.form-group input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.form-hint {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: -4px;
}

/* Wallet Info Card */
.wallet-info-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.wallet-info-header {
  display: flex;
  align-items: center;
  gap: 8px;
  color: white;
  font-weight: 600;
  margin-bottom: 12px;
  font-size: 14px;
}

.wallet-info-header svg {
  stroke: #ffd700;
}

.wallet-info-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.info-label {
  color: rgba(255, 255, 255, 0.7);
}

.info-value {
  color: white;
  font-weight: 500;
}

.network-badge {
  display: inline-block;
  background: rgba(255, 215, 0, 0.2);
  color: #ffd700;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
}

.address-text {
  word-break: break-all;
  font-family: 'Courier New', monospace;
  font-size: 11px;
}

.submit-button {
  width: 100%;
  padding: 14px;
  background: rgba(255, 215, 0, 0.2);
  border: 1px solid rgba(255, 215, 0, 0.4);
  border-radius: 8px;
  color: #ffd700;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: 8px;
}

.submit-button:hover:not(:disabled) {
  background: rgba(255, 215, 0, 0.3);
  border-color: rgba(255, 215, 0, 0.6);
}

.submit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Transaction History */
.transaction-history {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.history-title {
  font-size: 18px;
  font-weight: 600;
  color: white;
}

.refresh-button {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 8px;
  color: white;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.refresh-button:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.2);
}

.refresh-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loading-state,
.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: rgba(255, 255, 255, 0.7);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.transactions-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.transaction-item {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  gap: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s;
}

.transaction-item:hover {
  background: rgba(255, 255, 255, 0.15);
}

.transaction-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.transaction-deposit .transaction-icon {
  background: rgba(34, 197, 94, 0.2);
  color: #22c55e;
}

.transaction-withdraw .transaction-icon {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

.transaction-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.transaction-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.transaction-type {
  font-size: 15px;
  font-weight: 600;
  color: white;
}

.transaction-amount {
  font-size: 16px;
  font-weight: 700;
}

.amount-positive {
  color: #22c55e;
}

.amount-negative {
  color: #ef4444;
}

.transaction-meta {
  display: flex;
  gap: 12px;
  align-items: center;
}

.transaction-method {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.transaction-status {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 500;
}

.status-pending {
  background: rgba(251, 191, 36, 0.2);
  color: #fbbf24;
}

.status-approved {
  background: rgba(34, 197, 94, 0.2);
  color: #22c55e;
}

.status-rejected {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

.transaction-date {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

@media (max-width: 768px) {
  .withdraw-content {
    padding: 16px;
  }

  .center-withdraw-section {
    width: 100%;
    max-width: 100%;
    padding: 24px 20px;
  }
}
</style>

