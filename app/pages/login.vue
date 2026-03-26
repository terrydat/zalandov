<template>
  <AuthLayout>
    <div v-if="errorMessage" class="error-banner">
      {{ errorMessage }}
    </div>
    <LoginForm @submit="handleLogin" />
  </AuthLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useCookie, navigateTo, definePageMeta } from '#imports'

const isLoading = ref(false)
const errorMessage = ref<string>('')

const handleLogin = async (data: { username: string; password: string }) => {
  isLoading.value = true
  errorMessage.value = ''
  
  try {
    const response = await $fetch<{ success: boolean; token?: string; user?: any }>('/api/auth/login', {
      method: 'POST',
      body: {
        username: data.username,
        password: data.password
      }
    })

    if (response.success && response.token) {
      // Lưu token vào cookie và localStorage
      const tokenCookie = useCookie('auth-token', {
        maxAge: 60 * 60 * 24 * 7, // 7 ngày
        secure: true,
        sameSite: 'lax'
      })
      tokenCookie.value = response.token
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_token', response.token!)
        localStorage.setItem('user', JSON.stringify(response.user))
        // Set flag để hiển thị welcome modal
        sessionStorage.setItem('showWelcomeModal', 'true')
      }
      
      // Nếu là admin, chuyển đến trang admin, ngược lại chuyển về home
      if (response.user?.role === 'admin') {
        await navigateTo('/admin')
      } else {
        await navigateTo('/')
      }
    }
  } catch (error: any) {
    console.error('Login error:', error)
    errorMessage.value = error.data?.message || error.message || 'Có lỗi xảy ra khi đăng nhập'
  } finally {
    isLoading.value = false
  }
}

definePageMeta({
  layout: false
})
</script>

<style scoped>
.error-banner {
  background: rgba(244, 67, 54, 0.2);
  border: 1px solid rgba(244, 67, 54, 0.5);
  color: #ffebee;
  padding: 0.875rem 1rem;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
  text-align: center;
  font-size: 0.9rem;
  animation: fadeInDown 0.3s ease;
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
</style>
