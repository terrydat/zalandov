export default defineNuxtRouteMiddleware((to, from) => {
  // Bỏ qua middleware nếu đang ở trang admin/login
  if (to.path === '/admin/login') {
    return
  }

  // Kiểm tra xem có token không
  const token = useCookie('auth-token')
  
  if (!token.value) {
    // Chưa đăng nhập, chuyển đến trang admin login
    return navigateTo('/admin/login')
  }

  // Kiểm tra role từ token (decode đơn giản)
  try {
    const parts = token.value.split('.')
    if (parts.length === 3) {
      const payload = JSON.parse(atob(parts[1]))
      if (payload.role !== 'admin') {
        // Không phải admin, chuyển về trang chủ
        return navigateTo('/')
      }
    }
  } catch (error) {
    // Token không hợp lệ, chuyển đến trang admin login
    return navigateTo('/admin/login')
  }
})

