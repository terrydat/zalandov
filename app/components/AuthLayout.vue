<template>
  <div class="auth-page" :style="{ backgroundImage: `url(${bgImage})` }">
    <!-- Phần trên: Logo và Language Selector -->
    <div class="top-section">
      <div class="language-selector-wrapper">
        <div class="language-selector" @click="toggleLanguageDropdown">
          {{ t('language.' + currentLocale) }}
          <svg class="language-arrow" :class="{ 'open': showLanguageDropdown }" width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 4L6 8L10 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div v-if="showLanguageDropdown" class="language-dropdown">
          <div 
            class="language-option" 
            :class="{ 'active': currentLocale === 'vi' }"
            @click="changeLanguage('vi')"
          >
            {{ t('language.vi') }}
          </div>
          <div 
            class="language-option" 
            :class="{ 'active': currentLocale === 'en' }"
            @click="changeLanguage('en')"
          >
            {{ t('language.en') }}
          </div>
        </div>
      </div>
      <div class="logo-container">
        <img src="~/assets/images/logo.png" alt="logo" class="logo-image">
      </div>
      <div class="pattern-overlay"></div>
    </div>

    <!-- Phần dưới: Form Content (slot) -->
    <div class="bottom-section">
      <div class="form-card">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from '@/composables/useI18n'
import bgImage from '~/assets/images/bg.png'

const { locale, t, setLocale } = useI18n()
const showLanguageDropdown = ref(false)

const currentLocale = computed(() => locale.value)

const toggleLanguageDropdown = () => {
  showLanguageDropdown.value = !showLanguageDropdown.value
}

const changeLanguage = (lang: 'vi' | 'en') => {
  setLocale(lang)
  showLanguageDropdown.value = false
}

// Đóng dropdown khi click ra ngoài
onMounted(() => {
  const handleClickOutside = (event: MouseEvent) => {
    const target = event.target as HTMLElement
    if (!target.closest('.language-selector-wrapper')) {
      showLanguageDropdown.value = false
    }
  }
  document.addEventListener('click', handleClickOutside)
  
  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
  })
})
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.logo-image {
  width: 200px;
}

/* Phần trên - 40% chiều cao */
.top-section {
  position: relative;
  height: 40vh;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

/* .pattern-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(ellipse at 15% 50%, rgba(100, 200, 255, 0.2) 0%, transparent 60%),
    radial-gradient(ellipse at 10% 45%, rgba(150, 220, 255, 0.15) 0%, transparent 50%);
  opacity: 0.7;
} */

.language-selector-wrapper {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  z-index: 10;
}

.language-selector {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #fff;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
  padding: 0.5rem 0.75rem;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 0.5rem;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  user-select: none;
}

.language-selector:hover {
  background: rgba(255, 255, 255, 0.2);
}

.language-arrow {
  transition: transform 0.3s ease;
  color: white;
}

.language-arrow.open {
  transform: rotate(180deg);
}

.language-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.5rem;
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  min-width: 150px;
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
  padding: 0.75rem 1rem;
  cursor: pointer;
  color: #333;
  font-size: 0.9rem;
  transition: all 0.2s ease;
  user-select: none;
}

.language-option:hover {
  background: #f5f5f5;
}

.language-option.active {
  background: #00796B;
  color: white;
  font-weight: 500;
}

.logo-container {
  position: relative;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Phần dưới - 60% chiều cao */
.bottom-section {
  flex: 1;
  padding: 2rem 1.5rem;
  display: flex;
  flex-direction: column;
  min-height: 60vh;
  position: relative;
  z-index: 1;
}

/* Card form - giữ màu xanh cũ, border và bo góc trên */
.form-card {
  flex: 1;
  background: #00796B;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-bottom: none;
  border-radius: 1.25rem 1.25rem 0 0;
  padding: 2rem 1.5rem;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
}

/* Responsive cho mobile */
@media (max-width: 768px) {
  .top-section {
    height: 35vh;
  }

  .bottom-section {
    min-height: 65vh;
    padding: 1.5rem 1.25rem;
  }

  .form-card {
    padding: 1.5rem 1.25rem;
    border-radius: 1rem 1rem 0 0;
  }
}

@media (max-width: 480px) {
  .top-section {
    height: 30vh;
  }

  .bottom-section {
    min-height: 70vh;
  }

  .form-card {
    padding: 1.25rem 1rem;
    border-radius: 0.875rem 0.875rem 0 0;
  }
}
</style>

