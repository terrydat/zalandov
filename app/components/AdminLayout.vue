<template>
  <div class="admin-layout">
    <!-- Overlay mobile -->
    <div
      v-if="mobileMenuOpen"
      class="sidebar-overlay"
      aria-hidden="true"
      @click="closeMobileMenu"
    />

    <!-- Sidebar -->
    <aside class="sidebar" :class="{ 'collapsed': sidebarCollapsed, 'mobile-open': mobileMenuOpen }">
      <div class="sidebar-header">
        <img v-if="!sidebarCollapsed" src="~/assets/images/logo.png" alt="logo" class="logo-image">
        <button class="toggle-btn" @click="toggleSidebar">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 5H17M3 10H17M3 15H17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
      
      <nav class="sidebar-nav" @click="closeMobileMenu">
        <NuxtLink to="/admin" class="nav-item" :class="{ 'active': $route.path === '/admin' }">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 4C3 3.44772 3.44772 3 4 3H16C16.5523 3 17 3.44772 17 4V16C17 16.5523 16.5523 17 16 17H4C3.44772 17 3 16.5523 3 16V4Z" stroke="currentColor" stroke-width="1.5"/>
            <path d="M3 7H17M7 3V7" stroke="currentColor" stroke-width="1.5"/>
          </svg>
          <span v-if="!sidebarCollapsed">Dashboard</span>
        </NuxtLink>
        
        <NuxtLink to="/admin/users" class="nav-item" :class="{ 'active': $route.path.startsWith('/admin/users') }">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M13 6C13 7.65685 11.6569 9 10 9C8.34315 9 7 7.65685 7 6C7 4.34315 8.34315 3 10 3C11.6569 3 13 4.34315 13 6Z" stroke="currentColor" stroke-width="1.5"/>
            <path d="M10 11C7.23858 11 5 13.2386 5 16V17H15V16C15 13.2386 12.7614 11 10 11Z" stroke="currentColor" stroke-width="1.5"/>
          </svg>
          <span v-if="!sidebarCollapsed">Quản lý người dùng</span>
        </NuxtLink>
        
        <NuxtLink to="/admin/referral-codes" class="nav-item" :class="{ 'active': $route.path.startsWith('/admin/referral-codes') }">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 2L2 5L10 8L18 5L10 2Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M2 13L10 16L18 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M2 10L10 13L18 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span v-if="!sidebarCollapsed">Mã giới thiệu</span>
        </NuxtLink>
        
        <NuxtLink to="/admin/vip-levels" class="nav-item" :class="{ 'active': $route.path.startsWith('/admin/vip-levels') }">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 15C13.866 15 17 11.866 17 8C17 4.13401 13.866 1 10 1C6.13401 1 3 4.13401 3 8C3 11.866 6.13401 15 10 15Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M6.21 11.89L5 19L10 17L15 19L13.79 11.88" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span v-if="!sidebarCollapsed">Cấp độ VIP</span>
        </NuxtLink>
        
        <NuxtLink to="/admin/products" class="nav-item" :class="{ 'active': $route.path.startsWith('/admin/products') }">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 3H5L5.4 5M7 13H15L18 5H5.4M7 13L5.4 5M7 13L4.7 15.3C4.3 15.7 4.6 16.5 5.1 16.5H16M11 8.5V11.5M14 8.5V11.5M9 10.5H16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span v-if="!sidebarCollapsed">Quản lý sản phẩm</span>
        </NuxtLink>
        
        <NuxtLink to="/admin/events" class="nav-item" :class="{ 'active': $route.path.startsWith('/admin/events') }">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15 2H5C3.89543 2 3 2.89543 3 4V16C3 17.1046 3.89543 18 5 18H15C16.1046 18 17 17.1046 17 16V4C17 2.89543 16.1046 2 15 2Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M3 7H17M7 2V7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span v-if="!sidebarCollapsed">Quản lý sự kiện</span>
        </NuxtLink>
        
        <NuxtLink to="/admin/transactions" class="nav-item" :class="{ 'active': $route.path.startsWith('/admin/transactions') }">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 5H18M4 5V15C4 16.1046 4.89543 17 6 17H14C15.1046 17 16 16.1046 16 15V5M6 5V3C6 2.44772 6.44772 2 7 2H13C13.5523 2 14 2.44772 14 3V5M6 9H8M12 9H14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span v-if="!sidebarCollapsed">Quản lý giao dịch</span>
        </NuxtLink>
        
        <NuxtLink to="/admin/orders" class="nav-item" :class="{ 'active': $route.path.startsWith('/admin/orders') }">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 3H5L5.4 5M7 13H15L18 5H5.4M7 13L5.4 5M7 13L4.7 15.3C4.3 15.7 4.6 16.5 5.1 16.5H16M11 8.5V11.5M14 8.5V11.5M9 10.5H16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span v-if="!sidebarCollapsed">Quản lý đơn hàng</span>
        </NuxtLink>
        
        <NuxtLink to="/admin/support" class="nav-item" :class="{ 'active': $route.path.startsWith('/admin/support') }">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 8C18 4.68629 15.3137 2 12 2C8.68629 2 6 4.68629 6 8C6 11.3137 8.68629 14 12 14C12.5 14 12.98 13.94 13.44 13.82L16 16L18 8Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M2 16L4 14L6 16L10 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span v-if="!sidebarCollapsed">Chăm sóc khách hàng</span>
        </NuxtLink>
      </nav>

      <div class="sidebar-footer">
        <button class="logout-btn" @click="closeMobileMenu(); handleLogout()">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 17H4C3.44772 17 3 16.5523 3 16V4C3 3.44772 3.44772 3 4 3H7M14 14L17 10M17 10L14 6M17 10H7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span v-if="!sidebarCollapsed">Đăng xuất</span>
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <div class="main-content" :class="{ 'collapsed': sidebarCollapsed }">
      <header class="header">
        <button type="button" class="menu-toggle" aria-label="Mở menu" @click="openMobileMenu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 6H21M3 12H21M3 18H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <h1 class="page-title">{{ pageTitle }}</h1>
        <div class="user-info">
          <span class="user-name">{{ userName }}</span>
          <div class="profile-dropdown" ref="dropdownRef">
            <button class="profile-btn" @click="toggleDropdown">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10 10C12.7614 10 15 7.76142 15 5C15 2.23858 12.7614 0 10 0C7.23858 0 5 2.23858 5 5C5 7.76142 7.23858 10 10 10Z" fill="currentColor"/>
                <path d="M10 12C6.68629 12 2 13.7909 2 17V20H18V17C18 13.7909 13.3137 12 10 12Z" fill="currentColor"/>
              </svg>
            </button>
            <div class="dropdown-menu" v-if="showDropdown">
              <button class="dropdown-item" @click="openChangePasswordModal">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M15 8V6C15 4.34315 13.6569 3 12 3H8C6.34315 3 5 4.34315 5 6V8M10 14V16M10 10C11.1046 10 12 10.8954 12 12C12 13.1046 11.1046 14 10 14C8.89543 14 8 13.1046 8 12C8 10.8954 8.89543 10 10 10Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>Đổi mật khẩu</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <!-- Modal đổi mật khẩu -->
      <div v-if="showChangePasswordModal" class="modal-overlay" @click.self="closeChangePasswordModal">
        <div class="modal-content">
          <div class="modal-header">
            <h2>Đổi mật khẩu</h2>
            <button class="modal-close" @click="closeChangePasswordModal">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
          <form @submit.prevent="handleChangePassword" class="modal-body">
            <div class="form-group">
              <label for="currentPassword">Mật khẩu hiện tại</label>
              <input
                id="currentPassword"
                v-model="passwordForm.currentPassword"
                type="password"
                placeholder="Nhập mật khẩu hiện tại"
                required
              />
            </div>
            <div class="form-group">
              <label for="newPassword">Mật khẩu mới</label>
              <input
                id="newPassword"
                v-model="passwordForm.newPassword"
                type="password"
                placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                required
                minlength="6"
              />
            </div>
            <div class="form-group">
              <label for="confirmPassword">Xác nhận mật khẩu mới</label>
              <input
                id="confirmPassword"
                v-model="passwordForm.confirmPassword"
                type="password"
                placeholder="Nhập lại mật khẩu mới"
                required
                minlength="6"
              />
            </div>
            <div v-if="passwordError" class="error-message">
              {{ passwordError }}
            </div>
            <div class="modal-footer">
              <button type="button" class="btn-cancel" @click="closeChangePasswordModal">Hủy</button>
              <button type="submit" class="btn-submit" :disabled="isChangingPassword">
                {{ isChangingPassword ? 'Đang xử lý...' : 'Đổi mật khẩu' }}
              </button>
            </div>
          </form>
        </div>
      </div>
      
      <main class="content">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
const toast = useToast()
const sidebarCollapsed = ref(false)
const mobileMenuOpen = ref(false)
const userName = ref('')
const showDropdown = ref(false)
const showChangePasswordModal = ref(false)
const isChangingPassword = ref(false)
const passwordError = ref('')
const dropdownRef = ref<HTMLElement | null>(null)

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const openMobileMenu = () => {
  mobileMenuOpen.value = true
}

const closeMobileMenu = () => {
  mobileMenuOpen.value = false
}

const pageTitle = computed(() => {
  const route = useRoute()
  if (route.path === '/admin') return 'Dashboard'
  if (route.path.startsWith('/admin/users')) return 'Quản lý người dùng'
  if (route.path.startsWith('/admin/referral-codes')) return 'Quản lý mã giới thiệu'
  if (route.path.startsWith('/admin/vip-levels')) return 'Quản lý cấp độ VIP'
  if (route.path.startsWith('/admin/products')) return 'Quản lý sản phẩm'
  if (route.path.startsWith('/admin/events')) return 'Quản lý sự kiện'
  if (route.path.startsWith('/admin/transactions')) return 'Quản lý giao dịch'
  if (route.path.startsWith('/admin/orders')) return 'Quản lý đơn hàng'
  if (route.path.startsWith('/admin/support')) return 'Chăm sóc khách hàng'
  return 'Admin Panel'
})

const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value
}

const openChangePasswordModal = () => {
  showDropdown.value = false
  showChangePasswordModal.value = true
  passwordForm.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
  passwordError.value = ''
}

const closeChangePasswordModal = () => {
  showChangePasswordModal.value = false
  passwordForm.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
  passwordError.value = ''
}

const handleChangePassword = async () => {
  passwordError.value = ''
  
  // Validation
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordError.value = 'Mật khẩu mới và xác nhận mật khẩu không khớp'
    return
  }

  if (passwordForm.value.newPassword.length < 6) {
    passwordError.value = 'Mật khẩu mới phải có ít nhất 6 ký tự'
    return
  }

  isChangingPassword.value = true

  try {
    const token = useCookie('auth-token').value
    const response = await $fetch('/api/admin/change-password', {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: {
        currentPassword: passwordForm.value.currentPassword,
        newPassword: passwordForm.value.newPassword
      }
    })

    if (response.success) {
      toast.success('Đổi mật khẩu thành công!')
      closeChangePasswordModal()
    }
  } catch (error: any) {
    passwordError.value = error.data?.message || error.message || 'Có lỗi xảy ra khi đổi mật khẩu'
    toast.error(passwordError.value)
  } finally {
    isChangingPassword.value = false
  }
}

const handleLogout = async () => {
  // Xóa token
  const token = useCookie('auth-token')
  token.value = null
  
  // Xóa localStorage
  if (process.client) {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user')
  }
  
  // Chuyển về trang login
  await navigateTo('/login')
}

// Đóng dropdown khi click ra ngoài + đóng menu mobile khi đổi route / resize
onMounted(async () => {
  try {
    const token = useCookie('auth-token')
    if (token.value) {
      const parts = token.value.split('.')
      if (parts.length === 3) {
        const payload = JSON.parse(atob(parts[1]))
        userName.value = payload.username || 'Admin'
      }
    }
  } catch (error) {
    console.error('Error getting user info:', error)
  }

  if (process.client) {
    document.addEventListener('click', (e) => {
      if (dropdownRef.value && !dropdownRef.value.contains(e.target as Node)) {
        showDropdown.value = false
      }
    })
    const handleResize = () => {
      if (window.innerWidth >= 769) closeMobileMenu()
    }
    window.addEventListener('resize', handleResize)
    onUnmounted(() => window.removeEventListener('resize', handleResize))
  }
})

const route = useRoute()
watch(() => route.path, () => closeMobileMenu())
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f5f5;
}

/* Sidebar */
.sidebar {
  width: 260px;
  background: #1a1a1a;
  color: white;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  position: fixed;
  height: 100vh;
  left: 0;
  top: 0;
  z-index: 100;
}

.sidebar.collapsed {
  width: 80px;
}

.sidebar-header {
  padding: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo-image {
  width: 120px;
  height: auto;
}

.toggle-btn {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  transition: background 0.2s;
}

.toggle-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.sidebar-nav {
  flex: 1;
  padding: 1rem 0;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1.5rem;
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  transition: all 0.2s;
  margin: 0.25rem 1rem;
  border-radius: 0.5rem;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: white;
}

.nav-item.active {
  background: #00796B;
  color: white;
}

.nav-item svg {
  flex-shrink: 0;
}

.sidebar-footer {
  padding: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.logout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1.5rem;
  background: rgba(255, 0, 0, 0.1);
  border: 1px solid rgba(255, 0, 0, 0.2);
  color: #ff6b6b;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
}

.logout-btn:hover {
  background: rgba(255, 0, 0, 0.2);
  border-color: rgba(255, 0, 0, 0.3);
}

/* Main Content */
.main-content {
  flex: 1;
  margin-left: 260px;
  transition: margin-left 0.3s ease;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-content.collapsed {
  margin-left: 80px;
}

.header {
  background: white;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-name {
  color: #666;
  font-size: 0.9rem;
}

.profile-dropdown {
  position: relative;
}

.profile-btn {
  background: #f5f5f5;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  color: #666;
}

.profile-btn:hover {
  background: #e0e0e0;
  color: #1a1a1a;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 0.5rem);
  right: 0;
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 180px;
  z-index: 1000;
  overflow: hidden;
}

.dropdown-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  background: none;
  border: none;
  text-align: left;
  cursor: pointer;
  color: #1a1a1a;
  font-size: 0.9rem;
  transition: background 0.2s;
}

.dropdown-item:hover {
  background: #f5f5f5;
}

.dropdown-item svg {
  flex-shrink: 0;
  color: #666;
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
  z-index: 2000;
  padding: 1rem;
}

.modal-content {
  background: white;
  border-radius: 1rem;
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a1a1a;
}

.modal-close {
  background: none;
  border: none;
  cursor: pointer;
  color: #666;
  padding: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.25rem;
  transition: all 0.2s;
}

.modal-close:hover {
  background: #f5f5f5;
  color: #1a1a1a;
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #1a1a1a;
  font-size: 0.9rem;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.form-group input:focus {
  outline: none;
  border-color: #00796B;
}

.error-message {
  background: #fee;
  color: #c33;
  padding: 0.75rem;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.modal-footer {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  padding-top: 1rem;
  border-top: 1px solid #e0e0e0;
}

.btn-cancel,
.btn-submit {
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

.btn-submit {
  background: #00796B;
  color: white;
}

.btn-submit:hover:not(:disabled) {
  background: #005a4f;
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

/* Nút menu mobile - ẩn trên desktop */
.menu-toggle {
  display: none;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  margin-right: 0.75rem;
  background: #f5f5f5;
  border: none;
  border-radius: 0.5rem;
  color: #1a1a1a;
  cursor: pointer;
  transition: background 0.2s;
  flex-shrink: 0;
}

.menu-toggle:hover {
  background: #e0e0e0;
}

/* Overlay khi mở sidebar trên mobile */
.sidebar-overlay {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 99;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Responsive */
@media (max-width: 768px) {
  .menu-toggle {
    display: flex;
  }

  .sidebar-overlay {
    display: block;
  }

  .sidebar {
    width: 280px;
    max-width: 85vw;
    transform: translateX(-100%);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }

  .sidebar.mobile-open {
    transform: translateX(0);
    box-shadow: 4px 0 24px rgba(0, 0, 0, 0.2);
  }

  .sidebar.collapsed {
    width: 280px;
    max-width: 85vw;
  }

  .sidebar.mobile-open.collapsed {
    width: 280px;
    max-width: 85vw;
  }

  .main-content {
    margin-left: 0;
  }

  .main-content.collapsed {
    margin-left: 0;
  }

  .header {
    padding: 1rem 1.25rem;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .page-title {
    font-size: 1.25rem;
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .user-info {
    gap: 0.5rem;
  }

  .user-name {
    font-size: 0.8rem;
    max-width: 100px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .content {
    padding: 1rem;
  }

  .modal-overlay {
    padding: 0.75rem;
    align-items: flex-start;
  }

  .modal-content {
    max-height: calc(100vh - 1.5rem);
  }
}

@media (max-width: 480px) {
  .header {
    padding: 0.75rem 1rem;
  }

  .page-title {
    font-size: 1.1rem;
  }

  .user-name {
    display: none;
  }

  .content {
    padding: 0.75rem;
  }
}
</style>

