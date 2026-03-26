<template>
  <div class="user-layout">
    <!-- Header with Logo and User Avatar -->
    <div v-if="!hideHeader" class="header-section">
      <div class="logo-section">
        <img src="~/assets/images/logo.png" alt="logo" class="logo-img">
      </div>
      <div class="header-right">
        <NuxtLink to="/support" class="support-icon" title="Chăm sóc khách hàng">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
            <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
          </svg>
        </NuxtLink>
      </div>
    </div>

    <!-- Main Content -->
    <div class="main-content">
      <slot />
    </div>

    <!-- Bottom Navigation -->
    <div class="bottom-nav">
      <NuxtLink to="/" class="nav-icon" :class="{ active: route.path === '/' }">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
      </NuxtLink>
      <NuxtLink to="/orders" class="nav-icon" :class="{ active: route.path === '/orders' }">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <polyline points="10 9 9 9 8 9"/>
        </svg>
      </NuxtLink>
      <NuxtLink to="/explore" class="nav-icon nav-icon-explore" :class="{ active: route.path === '/explore' }">
        <img src="~/assets/images/tenlua.svg" alt="explore" class="nav-icon-img">
      </NuxtLink>
      <NuxtLink to="/support" class="nav-icon" :class="{ active: route.path === '/support' }" title="Chăm sóc khách hàng">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
        </svg>
      </NuxtLink>
      <NuxtLink to="/profile" class="nav-icon" :class="{ active: route.path === '/profile' }">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  hideHeader?: boolean
}

withDefaults(defineProps<Props>(), {
  hideHeader: false
})

const route = useRoute()
</script>

<style>

.user-layout {
  min-height: 100vh;
  color: white;
  font-family: 'Roboto', sans-serif;
  padding-bottom: 100px;
  position: relative;
  width: 100%;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
}

/* Header Section */
.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.support-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  padding: 6px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  transition: background 0.2s;
}
.support-icon:hover {
  background: rgba(255, 255, 255, 0.2);
}
.support-icon svg {
  stroke: white;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-img {
  /* width: 32px; */
  height: 32px;
  object-fit: contain;
}

.logo-text {
  display: flex;
  flex-direction: column;
}

.logo-main {
  font-size: 16px;
  font-weight: 600;
  color: white;
}

.logo-sub {
  font-size: 11px;
  color: white;
  opacity: 0.8;
}

.main-content {
  flex: 1;
}

/* Bottom Navigation */
.bottom-nav {
  position: fixed;
  bottom: 0px;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 500px;
  background: #00796B;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 12px 0;
  z-index: 100;
}

.nav-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: white;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.nav-icon:hover {
  background: rgba(255, 255, 255, 0.1);
}

.nav-icon.active {
  background: rgba(255, 255, 255, 0.2);
}

.nav-icon.active svg {
  stroke: #ffd700;
}

.nav-icon-img {
  width: 28px;
  height: 28px;
  filter: brightness(0) invert(1);
  transition: all 0.3s ease;
}

.nav-icon.active .nav-icon-img {
  filter: brightness(0) invert(1) sepia(1) saturate(5) hue-rotate(0deg);
}

/* Explore icon: to hơn + scale nhấp nháy */
.nav-icon-explore {
  padding: 6px;
  animation: nav-pulse 1.5s ease-in-out infinite;
}

.nav-icon-explore .nav-icon-img {
  width: 36px;
  height: 36px;
}

@keyframes nav-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.12); }
}

@media (max-width: 768px) {
  .user-layout {
    max-width: 100vw;
    overflow-x: hidden;
  }
}
</style>
