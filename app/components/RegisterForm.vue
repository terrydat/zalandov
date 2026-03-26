<template>
  <div class="auth-form-container">
    <h1 class="auth-title">{{ t('register.title') }}</h1>
    
    <form @submit.prevent="handleSubmit" class="auth-form">
      <div class="form-group">
        <label for="username">{{ t('register.usernameLabel') }}</label>
        <div class="input-wrapper">
          <svg class="input-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <input
            id="username"
            v-model="username"
            type="text"
            :placeholder="t('register.usernamePlaceholder')"
            required
            class="form-input"
          />
        </div>
      </div>

      <div class="form-group">
        <label for="password">{{ t('register.passwordLabel') }}</label>
        <div class="input-wrapper">
          <svg class="input-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 11H6C4.9 11 4 11.9 4 13V19C4 20.1 4.9 21 6 21H18C19.1 21 20 20.1 20 19V13C20 11.9 19.1 11 18 11Z" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M7 11V7C7 5.34315 8.34315 4 10 4H14C15.6569 4 17 5.34315 17 7V11" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <input
            id="password"
            v-model="password"
            type="password"
            :placeholder="t('register.passwordPlaceholder')"
            required
            minlength="6"
            class="form-input"
          />
        </div>
      </div>

      <div class="form-group">
        <label for="confirmPassword">{{ t('register.confirmPasswordLabel') }}</label>
        <div class="input-wrapper">
          <svg class="input-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 11H6C4.9 11 4 11.9 4 13V19C4 20.1 4.9 21 6 21H18C19.1 21 20 20.1 20 19V13C20 11.9 19.1 11 18 11Z" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M7 11V7C7 5.34315 8.34315 4 10 4H14C15.6569 4 17 5.34315 17 7V11" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <input
            id="confirmPassword"
            v-model="confirmPassword"
            type="password"
            :placeholder="t('register.confirmPasswordPlaceholder')"
            required
            class="form-input"
          />
        </div>
      </div>

      <div v-if="passwordMismatch" class="error-message">
        {{ t('register.passwordMismatch') }}
      </div>

      <div class="form-group">
        <label for="referralCode">{{ t('register.referralCodeLabel') }}</label>
        <div class="input-wrapper">
          <svg class="input-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M2 17L12 22L22 17" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M2 12L12 17L22 12" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <input
            id="referralCode"
            v-model="referralCode"
            type="text"
            :placeholder="t('register.referralCodePlaceholder')"
            required
            class="form-input"
          />
        </div>
      </div>

      <div class="form-options">
        <label class="checkbox-label">
          <input type="checkbox" v-model="agreeTerms" required />
          <span>
            <template v-if="t('register.agreeTerms').includes('{link}')">
              {{ t('register.agreeTerms').split('{link}')[0] }}
              <NuxtLink to="#" class="terms-link">{{ t('register.termsLink') }}</NuxtLink>
              {{ t('register.agreeTerms').split('{link}')[1] || '' }}
            </template>
            <template v-else>
              {{ t('register.agreeTerms') }}
              <NuxtLink to="#" class="terms-link">{{ t('register.termsLink') }}</NuxtLink>
            </template>
          </span>
        </label>
      </div>

      <button type="submit" class="auth-btn" :disabled="isLoading || passwordMismatch">
        {{ isLoading ? t('register.registerButtonLoading') : t('register.registerButton') }}
      </button>
    </form>

    <div class="login-link">
      <NuxtLink to="/login" class="login-link-text">{{ t('register.loginLink') }}</NuxtLink>
    </div>

    <div class="terms-link">
      <NuxtLink to="#" class="terms-text">{{ t('login.terms') }}</NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from '@/composables/useI18n'

const { t } = useI18n()

const emit = defineEmits<{
  submit: [data: { username: string; password: string; referralCode: string }]
}>()

const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const referralCode = ref('')
const agreeTerms = ref(false)
const isLoading = ref(false)

const passwordMismatch = computed(() => {
  return confirmPassword.value !== '' && password.value !== confirmPassword.value
})

const handleSubmit = async () => {
  if (passwordMismatch.value) return

  isLoading.value = true
  try {
    emit('submit', { 
      username: username.value.trim(), 
      password: password.value,
      referralCode: referralCode.value 
    })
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

.error-message {
  color: #ffebee;
  background: rgba(244, 67, 54, 0.2);
  font-size: 0.875rem;
  padding: 0.75rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(244, 67, 54, 0.5);
  text-align: center;
}

.form-options {
  font-size: 0.9rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  color: white;
  font-size: 0.9rem;
}

.checkbox-label input[type="checkbox"] {
  cursor: pointer;
  width: 18px;
  height: 18px;
}

.checkbox-label :deep(.terms-link) {
  color: white;
  text-decoration: underline;
  font-weight: 500;
}

.checkbox-label :deep(.terms-link):hover {
  opacity: 0.8;
}

.auth-btn {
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

.login-link {
  margin-top: 1rem;
  text-align: center;
}

.login-link-text {
  color: white;
  font-size: 0.9rem;
  text-decoration: underline;
  transition: opacity 0.3s ease;
}

.login-link-text:hover {
  opacity: 0.8;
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

