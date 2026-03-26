export default defineNuxtRouteMiddleware((to, from) => {
  // Bỏ qua middleware nếu đang ở trang login hoặc register
  if (to.path === '/login' || to.path === '/register') {
    return
  }

  // Kiểm tra xem có token không
  const token = useCookie('auth-token')
  
  if (!token.value) {
    // Chưa đăng nhập, chuyển đến trang login
    return navigateTo('/login')
  }

  // Kiểm tra token có hợp lệ không (decode đơn giản để kiểm tra format)
  try {
    const parts = token.value.split('.')
    if (parts.length !== 3) {
      // Token không đúng format, chuyển đến trang login
      return navigateTo('/login')
    }
    
    // Có thể decode payload để kiểm tra thêm
    const payload = JSON.parse(atob(parts[1]))
    if (!payload.userId) {
      // Token không có userId, chuyển đến trang login
      return navigateTo('/login')
    }
  } catch (error) {
    // Token không hợp lệ, chuyển đến trang login
    return navigateTo('/login')
  }
})

