<template>
  <div class="auth-form-container">
    <h1 class="auth-title">{{ t('login.title') }}</h1>
    
    <form @submit.prevent="handleSubmit" class="auth-form">
      <div class="form-group">
        <label for="username">{{ t('login.usernameLabel') }}</label>
        <div class="input-wrapper">
          <svg class="input-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <input
            id="username"
            v-model="username"
            type="text"
            :placeholder="t('login.usernamePlaceholder')"
            required
            class="form-input"
          />
        </div>
      </div>

      <div class="form-group">
        <label for="password">{{ t('login.passwordLabel') }}</label>
        <div class="input-wrapper">
          <svg class="input-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 11H6C4.9 11 4 11.9 4 13V19C4 20.1 4.9 21 6 21H18C19.1 21 20 20.1 20 19V13C20 11.9 19.1 11 18 11Z" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M7 11V7C7 5.34315 8.34315 4 10 4H14C15.6569 4 17 5.34315 17 7V11" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <input
            id="password"
            v-model="password"
            type="password"
            :placeholder="t('login.passwordPlaceholder')"
            required
            class="form-input"
          />
        </div>
      </div>

      <div class="forgot-password">
        <NuxtLink to="#" class="forgot-link">{{ t('login.forgotPassword') }}</NuxtLink>
      </div>

      <button type="submit" class="auth-btn" :disabled="isLoading">
        {{ isLoading ? t('login.loginButtonLoading') : t('login.loginButton') }}
      </button>

      <button type="button" @click="navigateTo('/register')" class="secondary-btn">
        {{ t('login.registerButton') }}
      </button>
    </form>

    <div class="terms-link">
      <NuxtLink to="#" class="terms-text">{{ t('login.terms') }}</NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from '@/composables/useI18n'

const { t } = useI18n()

const emit = defineEmits<{
  submit: [data: { username: string; password: string }]
}>()

const username = ref('')
const password = ref('')
const isLoading = ref(false)

const handleSubmit = async () => {
  isLoading.value = true
  try {
    emit('submit', { username: username.value.trim(), password: password.value })
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.auth-form-container {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.auth-title {
  color: white;
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 2rem;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  flex: 1;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  color: white;
  font-size: 0.95rem;
  font-weight: 500;
  text-align: center;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 1rem;
  width: 20px;
  height: 20px;
  z-index: 2;
  pointer-events: none;
}

.form-input {
  width: 100%;
  padding: 0.875rem 1rem 0.875rem 3rem;
  background: white;
  border: 1px solid #00796B;
  border-radius: 0.5rem;
  font-size: 1rem;
  color: #333;
  transition: all 0.3s ease;
}

.form-input::placeholder {
  color: #999;
}

.form-input:focus {
  outline: none;
  border-color: #004D40;
  box-shadow: 0 0 0 2px rgba(0, 121, 107, 0.2);
}

.forgot-password {
  display: flex;
  justify-content: flex-end;
  margin-top: -0.5rem;
}

.forgot-link {
  color: white;
  font-size: 0.9rem;
  text-decoration: none;
  transition: opacity 0.3s ease;
}

.forgot-link:hover {
  opacity: 0.8;
}

.auth-btn,
.secondary-btn {
  width: 100%;
  padding: 0.875rem;
  background: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 700;
  color: #00796B;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.auth-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.auth-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.secondary-btn {
  margin-top: -0.5rem;
}

.secondary-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.terms-link {
  margin-top: auto;
  padding-top: 1.5rem;
  text-align: center;
}

.terms-text {
  color: white;
  font-size: 0.85rem;
  text-decoration: underline;
  transition: opacity 0.3s ease;
}

.terms-text:hover {
  opacity: 0.8;
}

@media (max-width: 768px) {
  .auth-title {
    font-size: 1.5rem;
    margin-bottom: 1.5rem;
  }
}
</style>

