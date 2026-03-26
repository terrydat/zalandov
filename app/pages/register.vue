<template>
  <AuthLayout>
    <div v-if="errorMessage" class="error-banner">
      {{ errorMessage }}
    </div>
    <RegisterForm @submit="handleRegister" />
  </AuthLayout>
</template>

<script setup lang="ts">
const toast = useToast()
const isLoading = ref(false)
const errorMessage = ref<string>('')

const handleRegister = async (data: { username: string; password: string; referralCode: string }) => {
  if (isLoading.value) return

  isLoading.value = true
  errorMessage.value = ''
  
  try {
    // Bước 1: Đăng ký tài khoản
    const registerResponse = await $fetch('/api/auth/register', {
      method: 'POST',
      body: {
        username: data.username,
        password: data.password,
        referralCode: data.referralCode
      }
    })

    if (registerResponse.success) {
      // Bước 2: Tự động đăng nhập sau khi đăng ký thành công
      try {
        const loginResponse = await $fetch('/api/auth/login', {
          method: 'POST',
          body: {
            username: data.username,
            password: data.password
          }
        })

        if (loginResponse.success && loginResponse.token) {
          // Lưu token và user vào localStorage
          if (process.client) {
            localStorage.setItem('auth_token', loginResponse.token)
            localStorage.setItem('user', JSON.stringify(loginResponse.user))
          }

          // Hiển thị toast thành công
          toast.success('Đăng ký thành công! Đang chuyển vào trang chủ...', {
            timeout: 3000
          })
          
          // Chuyển đến trang home
          await navigateTo('/')
        }
      } catch (loginError: any) {
        // Nếu đăng nhập tự động thất bại, vẫn hiển thị toast và chuyển đến trang đăng nhập
        toast.success('Đăng ký thành công!', {
          timeout: 3000
        })
        await navigateTo('/login')
      }
    }
  } catch (error: any) {
    console.error('Register error:', error)
    errorMessage.value = error.data?.message || error.message || 'Có lỗi xảy ra khi đăng ký'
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
