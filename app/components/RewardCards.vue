<template>
  <div class="reward-cards-section">
    <div class="reward-card">
      <div class="reward-card-title">Điểm danh 3 ngày</div>
      <div class="reward-card-content">
        <span class="star-icon">⭐</span>
        <span>Tiền thưởng điểm danh USD 10</span>
      </div>
    </div>
    <div class="reward-card">
      <div class="reward-card-title">Điểm danh 7 ngày</div>
      <div class="reward-card-content">
        <span class="star-icon">⭐</span>
        <span>Người dùng cao cấp 1 ngày</span>
      </div>
      <div class="reward-card-content">
        <span class="star-icon">⭐</span>
        <span>Tiền thưởng điểm danh USD 30</span>
      </div>
    </div>
  </div>

  <div class="reward-instructions">
    *Tất cả phần thưởng có thể nhận bằng cách chụp màn hình và gửi cho bộ phận hỗ trợ người dùng
  </div>
</template>

<script setup lang="ts">
// RewardCards component - Hiển thị thông tin phần thưởng
</script>

<style scoped>
.reward-cards-section {
  margin: 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.reward-card {
  background: #00796B;
  padding: 16px;
  border-radius: 12px;
}

.reward-card-title {
  font-size: 14px;
  margin-bottom: 12px;
  font-weight: 600;
}

.reward-card-content {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  margin-bottom: 8px;
}

.star-icon {
  font-size: 18px;
}

.reward-instructions {
  margin: 0 16px 16px;
  padding: 12px;
  background: #00796B;
  border-radius: 8px;
  font-size: 11px;
  line-height: 1.4;
  text-align: center;
}
</style>
