<template>
  <div class="vip-section">
    <div class="vip-level" v-for="level in vipLevels" :key="level.id">
      <div class="vip-icon">
        <div class="vip-shield" :class="level.shieldClass">
          <div class="shield-content">
            <div class="shield-emoji">{{ level.emoji }}</div>
            <div class="shield-text">{{ level.shieldText }}</div>
          </div>
        </div>
      </div>
      <div class="vip-details">
        <div class="vip-name">{{ level.name }}</div>
        <div class="vip-info">Số tiền tối thiểu ${{ level.minAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</div>
        <div class="vip-info">Hoa hồng {{ level.commission.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}%</div>
        <div class="vip-info">Đơn hàng tối đa/ngày {{ level.maxOrdersPerDay }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface VipLevel {
  id: number
  name: string
  minAmount: number
  commission: number
  maxOrdersPerDay: number
  shieldClass: string
  shieldText: string
  emoji: string
}

interface Props {
  vipLevels: VipLevel[]
}

defineProps<Props>()
</script>

<style scoped>
.vip-section {
  margin: 24px 16px;
  background: rgba(26, 26, 26, 0.6);
  border-radius: 12px;
  padding: 16px;
  position: relative;
  overflow: hidden;
}

.vip-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    repeating-linear-gradient(
      45deg,
      transparent,
      transparent 10px,
      rgba(40, 40, 40, 0.3) 10px,
      rgba(40, 40, 40, 0.3) 20px
    );
  pointer-events: none;
}

.vip-level {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
  position: relative;
  z-index: 1;
}

.vip-level:last-child {
  margin-bottom: 0;
}

.vip-icon {
  flex-shrink: 0;
}

.vip-shield {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.3);
  background: #00796B;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.shield-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.shield-emoji {
  font-size: 24px;
}

.shield-text {
  font-size: 8px;
  font-weight: 600;
  text-transform: uppercase;
}

.vip-shield.bronze .shield-emoji {
  filter: sepia(100%) saturate(200%) hue-rotate(15deg) brightness(0.8);
}

.vip-shield.silver .shield-emoji {
  filter: grayscale(100%) brightness(1.2);
}

.vip-shield.gold .shield-emoji {
  filter: sepia(100%) saturate(300%) hue-rotate(25deg);
}

.vip-shield.diamond .shield-emoji {
  filter: sepia(100%) saturate(200%) hue-rotate(270deg) brightness(1.1);
}

.vip-details {
  flex: 1;
}

.vip-name {
  font-size: 16px;
  font-weight: 600;
  color: #4ade80;
  margin-bottom: 8px;
}

.vip-info {
  font-size: 13px;
  margin-bottom: 4px;
  opacity: 0.9;
}
</style>
