<template>
  <UserLayout hide-header>
    <div class="profile-container">
      <!-- Header with Back Button and Logo -->
      <div class="profile-header">
        <button class="back-button" @click="goBack">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </button>
        <div class="header-logo">
          <img src="~/assets/images/logo.png" alt="logo" class="logo-icon">
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="profile-content">
        <!-- Profile Section Centered -->
        <div class="center-profile-section">
          <!-- User Profile Info -->
          <div class="user-profile">
            <div class="avatar-container" @click="triggerFileInput">
              <img 
                :src="getAvatarUrl()" 
                alt="avatar" 
                class="profile-avatar"
                @error="handleAvatarError"
              >
              <div v-if="isUploadingAvatar" class="avatar-loading">
                <div class="spinner"></div>
              </div>
              <div class="avatar-edit-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </div>
              <input
                ref="fileInput"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                style="display: none"
                @change="handleAvatarUpload"
              >
            </div>
            
            <div class="user-info">
              <div class="user-level">Normal</div>
              <div class="user-name">{{ userInfo.name || 'Người dùng' }}</div>
              <div class="referral-section">
                <div class="referral-label">Mã giới thiệu của tôi</div>
                <div class="referral-code">{{ userInfo.referralCode || 'N/A' }}</div>
              </div>
              
              <!-- Balance Section -->
              <div class="balance-section">
                <div class="balance-label">Số dư</div>
                <div class="balance-amount">{{ formatCurrency(userInfo.balance || 0) }}</div>
              </div>
              
              <!-- VIP Badge -->
              <div v-if="userInfo.vipLevel" class="vip-badge">
                <div class="badge-icon">{{ userInfo.vipLevel.emoji || '🛡️' }}</div>
                <span class="badge-text">{{ userInfo.vipLevel.shieldText || 'BRONZE' }}</span>
              </div>
            </div>
          </div>

          <!-- Menu Items -->
          <div class="menu-items">
            <div class="menu-item" @click="navigateTo('/orders')">
              Lịch sử đơn hàng
            </div>
            <div class="menu-item" @click="navigateTo('/events')">
              Sự kiện mới nhất
            </div>
            <div class="menu-item" @click="navigateTo('/wallet')">
              Liên kết ví
            </div>
            <div class="menu-item" @click="navigateTo('/deposit')">
              Nạp tiền
            </div>
            <div class="menu-item" @click="navigateTo('/withdraw')">
              Rút tiền
            </div>
            <div class="menu-item language-menu-item" @click.stop="toggleLanguageDropdown">
              <span>Chọn ngôn ngữ</span>
              <svg class="language-arrow" :class="{ 'open': showLanguageDropdown }" width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 4L6 8L10 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <div v-if="showLanguageDropdown" class="language-dropdown">
                <div 
                  class="language-option" 
                  :class="{ 'active': currentLocale === 'vi' }"
                  @click.stop="changeLanguage('vi')"
                >
                  {{ t('language.vi') }}
                </div>
                <div 
                  class="language-option" 
                  :class="{ 'active': currentLocale === 'en' }"
                  @click.stop="changeLanguage('en')"
                >
                  {{ t('language.en') }}
                </div>
              </div>
            </div>
            <!-- <div class="menu-item" @click="navigateTo('/terms')">
              Điều khoản
            </div> -->
            <!-- <div class="menu-item" @click="navigateTo('/faq')">
              Câu hỏi thường gặp
            </div> -->
            <div class="menu-item" @click="navigateTo('/about')">
              Về chúng tôi
            </div>
            <div class="menu-item logout-item" @click="handleLogout">
              Đăng xuất
            </div>
          </div>
        </div>
      </div>
    </div>
  </UserLayout>
</template>

<script setup lang="ts">
import { useI18n } from '@/composables/useI18n'

const toast = useToast()
const router = useRouter()
const { locale, t, setLocale } = useI18n()
const showLanguageDropdown = ref(false)

const currentLocale = computed(() => locale.value)

interface UserInfo {
  name?: string
  email: string
  referralCode: string
  balance: number
  avatar?: string | null
  vipLevel: {
    name: string
    shieldClass: string
    shieldText: string
    emoji: string
  } | null
}

const userInfo = ref<UserInfo>({
  email: '',
  referralCode: '',
  balance: 0,
  avatar: null,
  vipLevel: null
})

const fileInput = ref<HTMLInputElement | null>(null)
const isUploadingAvatar = ref(false)

const isLoading = ref(false)

// Load user profile data
const loadUserProfile = async () => {
  isLoading.value = true
  try {
    const response = await $fetch('/api/user/profile', {
      method: 'GET'
    })
    
    if (response.success && response.user) {
      userInfo.value = {
        name: response.user.username || '',
        username: response.user.username,
        referralCode: response.user.referralCode,
        balance: response.user.balance,
        avatar: response.user.avatar || null,
        vipLevel: response.user.vipLevel
      }
    }
  } catch (error: any) {
    console.error('Lỗi khi load thông tin user:', error)
    if (error.statusCode === 401) {
      // Chưa đăng nhập, redirect về login
      await navigateTo('/login')
    } else {
      toast.error('Không thể tải thông tin người dùng')
    }
  } finally {
    isLoading.value = false
  }
}

// Go back
const goBack = () => {
  router.back()
}

// Handle select language
const toggleLanguageDropdown = () => {
  showLanguageDropdown.value = !showLanguageDropdown.value
}

const changeLanguage = (lang: 'vi' | 'en') => {
  setLocale(lang)
  showLanguageDropdown.value = false
  toast.success(lang === 'vi' ? 'Đã chuyển sang Tiếng Việt' : 'Switched to English')
}

// Handle logout
const handleLogout = async () => {
  try {
    // Xóa token và user info
    if (process.client) {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user')
    }
    const tokenCookie = useCookie('auth-token')
    tokenCookie.value = null
    
    toast.success('Đăng xuất thành công')
    await navigateTo('/login')
  } catch (error) {
    console.error('Lỗi khi đăng xuất:', error)
    toast.error('Có lỗi xảy ra khi đăng xuất')
  }
}

// Trigger file input
const triggerFileInput = () => {
  if (fileInput.value) {
    fileInput.value.click()
  }
}

// Handle avatar upload
const handleAvatarUpload = async (event: Event) => {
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

  isUploadingAvatar.value = true
  try {
    // Tạo FormData
    const uploadFormData = new FormData()
    uploadFormData.append('avatar', file)

    // Lấy token từ localStorage hoặc cookie
    const token = process.client ? localStorage.getItem('auth_token') : null
    const tokenCookie = useCookie('auth-token')
    const authToken = token || tokenCookie.value

    // Upload file
    const response = await $fetch<{
      success: boolean
      message: string
      data?: {
        url: string
        filename: string
      }
    }>('/api/user/avatar/upload', {
      method: 'POST',
      body: uploadFormData,
      headers: authToken ? {
        'Authorization': `Bearer ${authToken}`
      } : {}
    })

    if (response.success && response.data?.url) {
      // Cập nhật avatar trong userInfo
      userInfo.value.avatar = response.data.url
      
      // Cập nhật localStorage nếu có
      if (process.client) {
        const savedUser = localStorage.getItem('user')
        if (savedUser) {
          try {
            const parsed = JSON.parse(savedUser)
            parsed.avatar = response.data.url
            localStorage.setItem('user', JSON.stringify(parsed))
          } catch (e) {
            console.error('Lỗi khi cập nhật localStorage:', e)
          }
        }
      }
      
      toast.success('Cập nhật avatar thành công')
    }
  } catch (error: any) {
    console.error('Lỗi khi upload avatar:', error)
    toast.error(error.data?.message || 'Có lỗi xảy ra khi upload avatar')
  } finally {
    isUploadingAvatar.value = false
    target.value = ''
  }
}

// Get avatar URL
const getAvatarUrl = (): string => {
  if (userInfo.value.avatar) {
    return userInfo.value.avatar
  }
  // Return placeholder SVG với icon user
  return '/images/avatars/avatar.jpg'
}

// Handle avatar error
const handleAvatarError = (event: Event) => {
  const img = event.target as HTMLImageElement
  // Fallback về avatar.jpg nếu ảnh không tồn tại
  img.src = '/images/avatars/avatar.jpg'
}

// Format currency
const formatCurrency = (amount: number): string => {
  return '$' + new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

// Đóng dropdown khi click ra ngoài
const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as HTMLElement
  if (!target.closest('.language-menu-item')) {
    showLanguageDropdown.value = false
  }
}

// Load data on mount
onMounted(async () => {
  await loadUserProfile()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

definePageMeta({
  layout: false
})
</script>

<style scoped>
.profile-container {
  min-height: 100vh;
  position: relative;
  /* background: #000; */
  overflow-x: hidden;
}

/* Profile Header */
.profile-header {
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
  /* width: 28px; */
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

/* Profile Content */
.profile-content {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  position: relative;
  min-height: calc(100vh - 120px);
  padding: 20px 16px;
}

/* Center Profile Section */
.center-profile-section {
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

/* User Profile */
.user-profile {
  text-align: center;
  margin-bottom: 32px;
}

.avatar-container {
  margin: 0 auto 16px;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  position: relative;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}

.avatar-container:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}

.avatar-container:hover .avatar-edit-icon {
  opacity: 1;
}

.profile-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.avatar-edit-icon {
  position: absolute;
  bottom: 0;
  right: 0;
  background: rgba(26, 90, 58, 0.9);
  border-radius: 50%;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid white;
  opacity: 1;
  transition: transform 0.3s, background 0.3s;
  pointer-events: none;
}

.avatar-container:hover .avatar-edit-icon {
  transform: scale(1.1);
  background: rgba(26, 90, 58, 1);
}

.avatar-loading {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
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

.user-info {
  color: white;
}

.user-level {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 4px;
}

.user-name {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.referral-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.referral-label {
  font-size: 12px;
  opacity: 0.8;
  margin-bottom: 6px;
}

.referral-code {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 1px;
  color: #ffd700;
}

.balance-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.balance-label {
  font-size: 12px;
  opacity: 0.8;
  margin-bottom: 6px;
}

.balance-amount {
  font-size: 20px;
  font-weight: 700;
  color: #4caf50;
  letter-spacing: 0.5px;
}

/* VIP Badge */
.vip-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.badge-icon {
  font-size: 16px;
}

.badge-text {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

/* Menu Items */
.menu-items {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.menu-item {
  padding: 14px 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  color: white;
  font-size: 15px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateX(4px);
}

.logout-item {
  margin-top: 8px;
  background: rgba(244, 67, 54, 0.2);
  border-color: rgba(244, 67, 54, 0.3);
}

.logout-item:hover {
  background: rgba(244, 67, 54, 0.3);
}

/* Language Selector */
.language-menu-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.language-menu-item span {
  text-align: center;
  flex: 1;
}

.language-arrow {
  position: absolute;
  right: 16px;
  transition: transform 0.3s ease;
  color: white;
  flex-shrink: 0;
}

.language-arrow.open {
  transform: rotate(180deg);
}

.language-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 4px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  overflow: hidden;
  z-index: 20;
  animation: fadeInDown 0.2s ease;
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.language-option {
  padding: 12px 16px;
  cursor: pointer;
  color: #333;
  font-size: 15px;
  transition: all 0.2s ease;
  text-align: center;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.language-option:last-child {
  border-bottom: none;
}

.language-option:hover {
  background: #f5f5f5;
}

.language-option.active {
  background: #00796B;
  color: white;
  font-weight: 600;
}

/* Footer */
.profile-footer {
  position: fixed;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 5;
  max-width: 500px;
  width: 100%;
  padding: 0 16px;
}

.footer-button {
  width: 100%;
  padding: 12px 24px;
  background: #00796B;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.footer-button:hover {
  background: #00695c;
}

/* Background Pattern */
.profile-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    repeating-linear-gradient(
      45deg,
      transparent,
      transparent 35px,
      rgba(255, 255, 255, 0.03) 35px,
      rgba(255, 255, 255, 0.03) 70px
    );
  pointer-events: none;
  z-index: 0;
}

@media (max-width: 768px) {
  .profile-content {
    padding: 16px;
  }

  .center-profile-section {
    width: 100%;
    max-width: 100%;
    padding: 24px 20px;
  }

  .profile-footer {
    bottom: 70px;
  }
}
</style>

