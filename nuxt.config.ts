// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  vite: {
    ssr: {
      noExternal: ['vue-toastification']
    }
  },
  runtimeConfig: {
    // Giá trị mặc định từ .env lúc dev/build; production set NUXT_MONGODB_URI khi chạy server
    mongodbUri: process.env.MONGODB_URI || process.env.NUXT_MONGODB_URI || '',
    public: {
      // Các biến công khai ở đây nếu cần
    }
  },
  css: ['~/assets/css/sttyle.css']
})
