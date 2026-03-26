<template>
  <div class="app-root" :class="{ 'app-root--user': isUserRoute }">
    <NuxtRouteAnnouncer />
    <div class="app-page-container">
      <NuxtPage />
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const isUserRoute = computed(() => !route.path.startsWith('/admin'))
</script>

<style>
.app-page-container {
  width: 100%;
  min-height: 100vh;
}
.app-root--user .app-page-container {
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
  border-radius: 0 0 2rem 2rem;
  overflow: hidden;
}
</style>
