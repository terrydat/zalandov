export default defineNuxtPlugin(async (nuxtApp) => {
  if (process.client) {
    const Toast = (await import('vue-toastification')).default
    await import('vue-toastification/dist/index.css')
    
    nuxtApp.vueApp.use(Toast, {
      transition: 'Vue-Toastification__fade',
      maxToasts: 5,
      newestOnTop: true,
      position: 'top-right',
      timeout: 3000,
      closeOnClick: true,
      pauseOnFocusLoss: true,
      pauseOnHover: true,
      draggable: true,
      draggablePercent: 0.6,
      showCloseButtonOnHover: false,
      hideProgressBar: false,
      closeButton: 'button',
      icon: true,
      rtl: false
    })
  }
})
