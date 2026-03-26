<template>
  <button 
    class="checkin-button" 
    :disabled="currentStreak === 7 || isLoading || hasCheckedInToday"
    @click="handleCheckIn"
  >
    {{ getButtonText() }}
  </button>
</template>

<script setup lang="ts">
const toast = useToast()

interface Props {
  currentStreak: number
  hasCheckedInToday: boolean
  isLoading: boolean
}

interface Emits {
  (e: 'checkIn'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const getButtonText = () => {
  if (props.isLoading) {
    return 'Đang xử lý...'
  }
  if (props.hasCheckedInToday) {
    return 'Đã điểm danh hôm nay'
  }
  if (props.currentStreak === 7) {
    return 'Đã điểm danh đủ 7 ngày'
  }
  return `Điểm danh ngày ${props.currentStreak + 1}/7`
}

const handleCheckIn = () => {
  if (props.hasCheckedInToday) {
    toast.warning('Bạn đã điểm danh hôm nay rồi. Vui lòng đợi đến ngày mai!')
    return
  }
  if (props.currentStreak < 7 && !props.isLoading) {
    emit('checkIn')
  }
}
</script>

<style scoped>
.checkin-button {
  width: calc(100% - 32px);
  margin: 16px;
  padding: 16px;
  background: #00796B;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.3s ease;
}

.checkin-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.checkin-button:not(:disabled):hover {
  background: #00695c;
}
</style>
