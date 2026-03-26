<template>
  <UserLayout hide-header>
    <div class="wallet-container">
      <!-- Header with Back Button and Logo -->
      <div class="wallet-header">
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
      <div class="wallet-content">
        <div class="center-wallet-section">
          <!-- Title -->
          <div class="wallet-title">Liên kết ví</div>

          <!-- Tabs -->
          <div class="tabs-container">
            <button 
              class="tab-button" 
              :class="{ active: activeTab === 'bank' }"
              @click="activeTab = 'bank'"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                <line x1="1" y1="10" x2="23" y2="10"/>
              </svg>
              Ngân hàng
            </button>
            <button 
              class="tab-button" 
              :class="{ active: activeTab === 'usdt' }"
              @click="activeTab = 'usdt'"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="2" x2="12" y2="22"/>
                <line x1="2" y1="12" x2="22" y2="12"/>
              </svg>
              USDT
            </button>
          </div>

          <!-- Bank Tab Content -->
          <div v-if="activeTab === 'bank'" class="tab-content">
            <div v-if="walletInfo.bankAccount" class="linked-info">
              <div class="bank-card">
                <div class="bank-card-header">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                    <line x1="1" y1="10" x2="23" y2="10"/>
                  </svg>
                  <div class="bank-card-title">Thẻ ngân hàng</div>
                </div>
                <div class="bank-card-body">
                  <div class="bank-card-field">
                    <span class="bank-card-label">Tên ngân hàng</span>
                    <span class="bank-card-value">{{ walletInfo.bankAccount.bankName }}</span>
                  </div>
                  <div class="bank-card-field">
                    <span class="bank-card-label">Số tài khoản</span>
                    <div class="account-number-container">
                      <span class="bank-card-value account-number">
                        {{ showAccountNumber ? walletInfo.bankAccount.accountNumber : maskedAccountNumber }}
                      </span>
                      <button 
                        class="eye-toggle-button" 
                        @click="toggleAccountNumber"
                        type="button"
                        :aria-label="showAccountNumber ? 'Ẩn số tài khoản' : 'Hiển thị số tài khoản'"
                      >
                        <svg v-if="showAccountNumber" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </svg>
                        <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                          <line x1="1" y1="1" x2="23" y2="23"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div class="bank-card-field">
                    <span class="bank-card-label">Chủ tài khoản</span>
                    <span class="bank-card-value">{{ walletInfo.bankAccount.accountHolder }}</span>
                  </div>
                  <div v-if="walletInfo.bankAccount.branch" class="bank-card-field">
                    <span class="bank-card-label">Chi nhánh</span>
                    <span class="bank-card-value">{{ walletInfo.bankAccount.branch }}</span>
                  </div>
                </div>
                <div class="bank-card-footer">
                  <span class="bank-card-status">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Đã liên kết
                  </span>
                </div>
              </div>
            </div>

            <form v-else class="wallet-form" @submit.prevent="handleBankSubmit">
              <div class="form-group">
                <label>Tên ngân hàng *</label>
                <input 
                  v-model="bankForm.bankName" 
                  type="text" 
                  placeholder="Ví dụ: Vietcombank, Techcombank..."
                  required
                >
              </div>
              <div class="form-group">
                <label>Số tài khoản *</label>
                <input 
                  v-model="bankForm.accountNumber" 
                  type="text" 
                  placeholder="Nhập số tài khoản"
                  required
                >
              </div>
              <div class="form-group">
                <label>Tên chủ tài khoản *</label>
                <input 
                  v-model="bankForm.accountHolder" 
                  type="text" 
                  placeholder="Nhập tên chủ tài khoản"
                  required
                >
              </div>
              <div class="form-group">
                <label>Chi nhánh (tùy chọn)</label>
                <input 
                  v-model="bankForm.branch" 
                  type="text" 
                  placeholder="Nhập chi nhánh"
                >
              </div>
              <button type="submit" class="submit-button" :disabled="isSubmitting">
                {{ isSubmitting ? 'Đang xử lý...' : 'Liên kết ngân hàng' }}
              </button>
            </form>
          </div>

          <!-- USDT Tab Content -->
          <div v-if="activeTab === 'usdt'" class="tab-content">
            <div v-if="walletInfo.usdtWallet" class="linked-info">
              <div class="info-card">
                <div class="info-header">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="2" x2="12" y2="22"/>
                    <line x1="2" y1="12" x2="22" y2="12"/>
                  </svg>
                  <span>Thông tin ví USDT đã liên kết</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Mạng:</span>
                  <span class="info-value network-badge">{{ walletInfo.usdtWallet.network }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Địa chỉ ví:</span>
                  <span class="info-value address-text">{{ walletInfo.usdtWallet.address }}</span>
                </div>
                <button class="edit-button" @click="showUsdtForm = true">
                  Chỉnh sửa
                </button>
              </div>
            </div>

            <form v-else class="wallet-form" @submit.prevent="handleUsdtSubmit">
              <div class="form-group">
                <label>Mạng *</label>
                <select v-model="usdtForm.network" required>
                  <option value="TRC20">TRC20 (Tron)</option>
                  <option value="ERC20">ERC20 (Ethereum)</option>
                  <option value="BEP20">BEP20 (Binance Smart Chain)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Địa chỉ ví USDT *</label>
                <input 
                  v-model="usdtForm.address" 
                  type="text" 
                  placeholder="Nhập địa chỉ ví USDT"
                  required
                >
                <small class="form-hint">Đảm bảo bạn nhập đúng địa chỉ ví để tránh mất tiền</small>
              </div>
              <button type="submit" class="submit-button" :disabled="isSubmitting">
                {{ isSubmitting ? 'Đang xử lý...' : 'Liên kết ví USDT' }}
              </button>
            </form>

            <!-- Edit Form -->
            <form v-if="showUsdtForm && walletInfo.usdtWallet" class="wallet-form" @submit.prevent="handleUsdtSubmit">
              <div class="form-group">
                <label>Mạng *</label>
                <select v-model="usdtForm.network" required>
                  <option value="TRC20">TRC20 (Tron)</option>
                  <option value="ERC20">ERC20 (Ethereum)</option>
                  <option value="BEP20">BEP20 (Binance Smart Chain)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Địa chỉ ví USDT *</label>
                <input 
                  v-model="usdtForm.address" 
                  type="text" 
                  placeholder="Nhập địa chỉ ví USDT"
                  required
                >
                <small class="form-hint">Đảm bảo bạn nhập đúng địa chỉ ví để tránh mất tiền</small>
              </div>
              <div class="form-actions">
                <button type="button" class="cancel-button" @click="cancelUsdtEdit">Hủy</button>
                <button type="submit" class="submit-button" :disabled="isSubmitting">
                  {{ isSubmitting ? 'Đang cập nhật...' : 'Cập nhật' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </UserLayout>
</template>

<script setup lang="ts">
const toast = useToast()
const router = useRouter()
const activeTab = ref<'bank' | 'usdt'>('bank')
const isSubmitting = ref(false)
const showUsdtForm = ref(false)
const showAccountNumber = ref(false)

// Computed property để mask số tài khoản (chỉ hiển thị 4 số cuối)
const maskedAccountNumber = computed(() => {
  if (!walletInfo.value.bankAccount?.accountNumber) {
    return ''
  }
  const accountNumber = walletInfo.value.bankAccount.accountNumber
  if (accountNumber.length <= 4) {
    return '*'.repeat(accountNumber.length)
  }
  const lastFour = accountNumber.slice(-4)
  const masked = '*'.repeat(accountNumber.length - 4)
  return masked + lastFour
})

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

const bankForm = ref({
  bankName: '',
  accountNumber: '',
  accountHolder: '',
  branch: ''
})

const usdtForm = ref({
  address: '',
  network: 'TRC20'
})

// Load wallet info
const loadWalletInfo = async () => {
  try {
    const response = await $fetch('/api/user/wallet', {
      method: 'GET'
    })
    
    if (response.success && response.data) {
      walletInfo.value = response.data
      
      // Pre-fill forms if data exists
      if (response.data.bankAccount) {
        bankForm.value = {
          bankName: response.data.bankAccount.bankName,
          accountNumber: response.data.bankAccount.accountNumber,
          accountHolder: response.data.bankAccount.accountHolder,
          branch: response.data.bankAccount.branch || ''
        }
      }
      
      if (response.data.usdtWallet) {
        usdtForm.value = {
          address: response.data.usdtWallet.address,
          network: response.data.usdtWallet.network
        }
      }
    }
  } catch (error: any) {
    console.error('Lỗi khi load thông tin wallet:', error)
    if (error.statusCode === 401) {
      await navigateTo('/login')
    } else {
      toast.error('Không thể tải thông tin ví')
    }
  }
}

// Handle bank submit
const handleBankSubmit = async () => {
  isSubmitting.value = true
  try {
    const response = await $fetch('/api/user/wallet/bank', {
      method: 'PUT',
      body: {
        bankName: bankForm.value.bankName,
        accountNumber: bankForm.value.accountNumber,
        accountHolder: bankForm.value.accountHolder,
        branch: bankForm.value.branch || undefined
      }
    })

    if (response.success) {
      toast.success(response.message || 'Liên kết ngân hàng thành công')
      await loadWalletInfo()
    }
  } catch (error: any) {
    console.error('Lỗi khi liên kết ngân hàng:', error)
    toast.error(error.data?.message || 'Có lỗi xảy ra khi liên kết ngân hàng')
  } finally {
    isSubmitting.value = false
  }
}

// Handle USDT submit
const handleUsdtSubmit = async () => {
  isSubmitting.value = true
  try {
    const response = await $fetch('/api/user/wallet/usdt', {
      method: 'PUT',
      body: {
        address: usdtForm.value.address,
        network: usdtForm.value.network
      }
    })

    if (response.success) {
      toast.success(response.message || 'Liên kết ví USDT thành công')
      await loadWalletInfo()
      showUsdtForm.value = false
    }
  } catch (error: any) {
    console.error('Lỗi khi liên kết ví USDT:', error)
    toast.error(error.data?.message || 'Có lỗi xảy ra khi liên kết ví USDT')
  } finally {
    isSubmitting.value = false
  }
}

// Cancel USDT edit
const cancelUsdtEdit = () => {
  showUsdtForm.value = false
  loadWalletInfo() // Reload to reset form
}

// Toggle hiển thị số tài khoản
const toggleAccountNumber = () => {
  showAccountNumber.value = !showAccountNumber.value
}

// Go back
const goBack = () => {
  router.back()
}

// Load data on mount
onMounted(async () => {
  await loadWalletInfo()
})

definePageMeta({
  layout: false
})
</script>

<style scoped>
.wallet-container {
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
}

/* Wallet Header */
.wallet-header {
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

/* Wallet Content */
.wallet-content {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  position: relative;
  min-height: calc(100vh - 120px);
  padding: 20px 16px;
}

.center-wallet-section {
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

.wallet-title {
  font-size: 24px;
  font-weight: 600;
  color: white;
  text-align: center;
  margin-bottom: 24px;
}

/* Tabs */
.tabs-container {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  background: rgba(255, 255, 255, 0.1);
  padding: 4px;
  border-radius: 12px;
}

.tab-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.tab-button:hover {
  color: white;
  background: rgba(255, 255, 255, 0.1);
}

.tab-button.active {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.tab-button svg {
  stroke: currentColor;
}

/* Tab Content */
.tab-content {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Linked Info */
.linked-info {
  margin-bottom: 20px;
}

/* Bank Card */
.bank-card {
  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  position: relative;
  overflow: hidden;
}

.bank-card::before {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(255, 215, 0, 0.1) 0%, transparent 70%);
  border-radius: 50%;
  transform: translate(30%, -30%);
}

.bank-card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  position: relative;
  z-index: 1;
}

.bank-card-header svg {
  stroke: #ffd700;
  flex-shrink: 0;
}

.bank-card-title {
  font-size: 18px;
  font-weight: 600;
  color: white;
}

.bank-card-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  position: relative;
  z-index: 1;
}

.bank-card-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.bank-card-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.6);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 500;
}

.bank-card-value {
  font-size: 16px;
  color: white;
  font-weight: 600;
}

.account-number-container {
  display: flex;
  align-items: center;
  gap: 10px;
}

.bank-card-value.account-number {
  font-family: 'Courier New', monospace;
  font-size: 18px;
  letter-spacing: 2px;
  color: #ffd700;
  flex: 1;
  word-break: break-all;
}

.eye-toggle-button {
  background: transparent;
  border: none;
  padding: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.7);
  transition: all 0.3s;
  border-radius: 4px;
  flex-shrink: 0;
}

.eye-toggle-button:hover {
  color: #ffd700;
  background: rgba(255, 255, 255, 0.1);
}

.eye-toggle-button:active {
  transform: scale(0.95);
}

.eye-toggle-button svg {
  stroke: currentColor;
}

.bank-card-footer {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  position: relative;
  z-index: 1;
}

.bank-card-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #4ade80;
  font-size: 13px;
  font-weight: 500;
}

.bank-card-status svg {
  stroke: #4ade80;
  width: 16px;
  height: 16px;
}

.info-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.info-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  color: white;
  font-weight: 600;
  font-size: 16px;
}

.info-header svg {
  stroke: #ffd700;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;
}

.info-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.info-value {
  font-size: 14px;
  color: white;
  font-weight: 500;
}

.network-badge {
  display: inline-block;
  background: rgba(255, 215, 0, 0.2);
  color: #ffd700;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
}

.address-text {
  word-break: break-all;
  font-family: 'Courier New', monospace;
  font-size: 12px;
}

.edit-button {
  width: 100%;
  padding: 12px;
  margin-top: 16px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.edit-button:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Form */
.wallet-form {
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

.form-hint {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: -4px;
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

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.cancel-button {
  flex: 1;
  padding: 14px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.cancel-button:hover {
  background: rgba(255, 255, 255, 0.2);
}

.form-actions .submit-button {
  flex: 1;
  margin-top: 0;
}

@media (max-width: 768px) {
  .wallet-content {
    padding: 16px;
  }

  .center-wallet-section {
    width: 100%;
    max-width: 100%;
    padding: 24px 20px;
  }

  .tab-button {
    font-size: 13px;
    padding: 10px 12px;
  }

  .tab-button svg {
    width: 18px;
    height: 18px;
  }
}
</style>

