<template>
  <div class="login-streak-section">
    <div class="streak-title">Người dùng đã đăng nhập liên tục ngày</div>
    <div class="streak-days">
      <div 
        v-for="day in [1, 2, 3, 4, 5, 6, 7]" 
        :key="day" 
        class="day-circle" 
        :class="{ 
          'reward-day': day === 3 || day === 7,
          'checked': checkedDays.includes(day),
          'clickable': !checkedDays.includes(day)
        }"
        @click="handleDayClick(day)"
      >
        <svg 
          v-if="checkedDays.includes(day)" 
          width="24" 
          height="24" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="white" 
          stroke-width="3"
        >
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <span v-else-if="day === 3 || day === 7" class="gift-icon">🎁</span>
        <svg
          v-else
          class="day-check-icon"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <span class="day-label">Day {{ day }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  checkedDays: number[]
}

interface Emits {
  (e: 'checkIn', day: number): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const handleDayClick = (day: number) => {
  if (!props.checkedDays.includes(day)) {
    emit('checkIn', day)
  }
}
</script>

<style scoped>
.login-streak-section {
  padding: 16px;
}

.streak-title {
  font-size: 14px;
  margin-bottom: 16px;
  text-align: center;
}

.streak-days {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  padding-bottom: 8px;
  scroll-behavior: smooth;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.streak-days::-webkit-scrollbar {
  display: none;
}

.day-circle {
  flex: 1;
  min-width: 56px;
  max-width: 72px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  transition: transform 0.2s ease;
}

.day-circle.clickable {
  cursor: pointer;
}

.day-circle.clickable:hover {
  transform: scale(1.05);
}

.day-circle.clickable:active {
  transform: scale(0.95);
}

.day-circle > svg,
.day-circle > .gift-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #2a2a2a;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s ease;
}

.day-circle.checked > svg,
.day-circle.checked > .gift-icon {
  background: #00796B;
}

.day-circle.clickable > .gift-icon,
.day-circle.clickable > .day-check-icon {
  background: #3a3a3a;
}

.day-check-icon {
  color: #888;
}

.gift-icon {
  font-size: 24px;
}

.day-label {
  font-size: 10px;
}
</style>
