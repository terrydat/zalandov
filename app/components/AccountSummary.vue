<template>
  <div class="account-summary">
    <div class="summary-item">
      <div class="summary-value">{{ formatCurrency(balance) }}</div>
      <div class="summary-label">Số dư hiện tại</div>
    </div>
    <div class="summary-item">
      <div class="summary-value">{{ formatCurrency(todayProfit) }}</div>
      <div class="summary-label">Lợi nhuận hôm nay</div>
    </div>
  </div>
</template>

<script setup lang="ts">
const balance = ref(0)
const todayProfit = ref(0)
const isLoading = ref(false)

// Format currency
const formatCurrency = (value: number) => {
  return '$' + value.toLocaleString('en-US')
}

// Load số dư hiện tại
const loadBalance = async () => {
  try {
    const response = await $fetch('/api/user/balance', {
      method: 'GET'
    })
    
    if (response.success && response.data) {
      balance.value = response.data.balance || 0
    }
  } catch (error: any) {
    console.error('Lỗi khi load số dư:', error)
    if (error.statusCode === 401) {
      await navigateTo('/login')
    }
  }
}

// Load lợi nhuận hôm nay
const loadTodayProfit = async () => {
  try {
    const response = await $fetch('/api/user/profit/today', {
      method: 'GET'
    })
    
    if (response.success && response.data) {
      todayProfit.value = response.data.todayProfit || 0
    }
  } catch (error: any) {
    console.error('Lỗi khi load lợi nhuận hôm nay:', error)
    if (error.statusCode === 401) {
      await navigateTo('/login')
    }
  }
}

// Load dữ liệu khi component mount
onMounted(async () => {
  isLoading.value = true
  await Promise.all([
    loadBalance(),
    loadTodayProfit()
  ])
  isLoading.value = false
})
</script>

<style scoped>
.account-summary {
  background: #00796B;
  margin: 16px;
  padding: 24px;
  border-radius: 12px;
  display: flex;
  justify-content: space-around;
}

.summary-item {
  text-align: center;
}

.summary-value {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
}

.summary-label {
  font-size: 12px;
  opacity: 0.9;
}
</style>
