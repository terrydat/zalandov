<template>
  <UserLayout>
    <!-- Welcome Modal - hiển thị khi người dùng vừa đăng nhập -->
    <WelcomeModal />

    <!-- Account Summary -->
    <AccountSummary />

    <!-- Daily Login Streak -->
    <LoginStreak :checked-days="checkedDays" @check-in="checkIn" />

    <!-- Check-in Button -->
    <CheckInButton 
      :current-streak="currentStreak" 
      :has-checked-in-today="hasCheckedInToday"
      :is-loading="isLoading"
      @check-in="handleCheckIn"
    />

    <!-- Reward Cards -->
    <RewardCards />

    <!-- VIP Membership Levels -->
    <VipLevels :vip-levels="vipLevels" />
  </UserLayout>
</template>

<script setup lang="ts">
const toast = useToast()

// Áp dụng middleware auth để kiểm tra user trước khi vào trang chủ
definePageMeta({
  middleware: 'auth'
})

// Quản lý trạng thái điểm danh
const checkedDays = ref<number[]>([])
const currentStreak = ref(0)
const hasCheckedInToday = ref(false)
const isLoading = ref(false)
const isLoadingData = ref(false)

// Load dữ liệu điểm danh từ API
const loadCheckInData = async () => {
  isLoadingData.value = true
  try {
    const response = await $fetch('/api/checkin', {
      method: 'GET'
    })
    
    if (response.success) {
      checkedDays.value = response.checkedDays || []
      currentStreak.value = response.currentStreak || 0
      hasCheckedInToday.value = response.hasCheckedInToday || false
    }
  } catch (error: any) {
    // Nếu lỗi 401 (chưa đăng nhập), không hiển thị lỗi vì có thể user chưa đăng nhập
    if (error.statusCode !== 401) {
      console.error('Lỗi khi load dữ liệu điểm danh:', error)
    }
    // Reset về giá trị mặc định nếu có lỗi
    checkedDays.value = []
    currentStreak.value = 0
  } finally {
    isLoadingData.value = false
  }
}

// Đọc dữ liệu từ API khi component mount
onMounted(async () => {
  await Promise.all([
    loadCheckInData(),
    loadVipLevels()
  ])
})

// Hàm xử lý điểm danh
const checkIn = async (day: number) => {
  // Kiểm tra xem ngày đã được điểm danh chưa
  if (checkedDays.value.includes(day)) {
    return
  }
  
  // Kiểm tra nếu đang loading
  if (isLoading.value) {
    return
  }
  
  isLoading.value = true
  
  try {
    const response = await $fetch('/api/checkin', {
      method: 'POST',
      body: {
        day: day
      }
    })
    
    if (response.success) {
      // Cập nhật danh sách ngày đã điểm danh
      checkedDays.value = [...checkedDays.value, day]
      currentStreak.value = response.currentStreak || day
      hasCheckedInToday.value = true
      
      // Hiển thị phần thưởng nếu có
      if (response.reward) {
        const rewardMessage = `${response.reward.message}\n\nPhần thưởng:\n${response.reward.rewards.map((r: string) => `- ${r}`).join('\n')}`
        toast.success(rewardMessage, {
          timeout: 5000
        })
      } else {
        toast.success(`Điểm danh ngày ${day} thành công!`)
      }
      
      // Reload data để cập nhật trạng thái
      await loadCheckInData()
    }
  } catch (error: any) {
    console.error('Lỗi khi điểm danh:', error)
    const errorMessage = error.data?.message || error.message || 'Có lỗi xảy ra khi điểm danh'
    toast.error(errorMessage)
  } finally {
    isLoading.value = false
  }
}

// Hàm xử lý khi click nút điểm danh
const handleCheckIn = async () => {
  // Kiểm tra đã điểm danh hôm nay chưa
  if (hasCheckedInToday.value) {
    toast.warning('Bạn đã điểm danh hôm nay rồi. Vui lòng đợi đến ngày mai!')
    return
  }
  
  // Tìm ngày tiếp theo cần điểm danh
  const nextDay = checkedDays.value.length + 1
  if (nextDay <= 7) {
    await checkIn(nextDay)
  }
}

// Load VIP levels từ API
const vipLevels = ref<any[]>([])
const loadingVipLevels = ref(false)

const loadVipLevels = async () => {
  loadingVipLevels.value = true
  try {
    const response = await $fetch('/api/vip-levels', {
      method: 'GET'
    })
    
    if (response.success) {
      vipLevels.value = response.data.map((vip: any) => ({
        id: vip.id,
        name: vip.name,
        minAmount: vip.minAmount,
        commission: vip.commission,
        maxOrdersPerDay: vip.maxOrdersPerDay,
        shieldClass: vip.shieldClass,
        shieldText: vip.shieldText,
        emoji: vip.emoji || '🛡️'
      }))
    }
  } catch (error: any) {
    console.error('Lỗi khi load VIP levels:', error)
    // Nếu có lỗi, không hiển thị gì hoặc có thể hiển thị danh sách mặc định
    vipLevels.value = []
  } finally {
    loadingVipLevels.value = false
  }
}
</script>

<style scoped>
/* Styles đã được di chuyển vào các component riêng */
</style>