<template>
  <Teleport to="body" v-if="isOpen">
    <div class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <!-- Close Button -->
        <button class="close-btn" @click="closeModal" aria-label="Đóng">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>

        <!-- Modal Body -->
        <div class="modal-body">
          <!-- Header Logo -->
          <div class="header-section">
            <h1 class="brand-name">zalando</h1>
            <p class="brand-subtitle">outlet</p>
          </div>

          <!-- Content Sections -->
          <div class="content-section">
            <p class="intro-text">
              zalando outlet có trách nhiệm cấp nhất nên tăng thương xuyên vị những lợi ích sau để đảm bảo chúng tối có được một nơi đáng tin cậy:
            </p>
          </div>

          <div class="feature-section">
            <div class="feature-item">
              <h2 class="feature-title">Bảo vệ</h2>
              <p class="feature-text">
                Tăng cường bảo mật internet, ngăn chặn lưu trữ truy cập lý do từ các hứng tự hack, spam, kề mạo danh và bot, xổ lý các ký hàng từ niên tăng hoặc plugin lớn thời đặ ngăn chặn các quốc tế chun con câu vạ kỹ phẩm để lâu hoặc giới hạn dịch vụ.
              </p>
            </div>

            <div class="feature-item">
              <h2 class="feature-title">Thiết kế</h2>
              <p class="feature-text">
                Cải thiện thẩm kỹ về tính thân thiện với người dùng, cung cấp nội dung và hỗ trợ, một nền tảng lớn thời hoặc khoó điều hương có thể khiến người dùng trăng xa. Bằng cách cập nhật thẩt kỹ về ưp định các biện pháp an toàn web, chúng tôi sẽ ngay lập tức hư hết những người dùng tiềm năng.
              </p>
            </div>

            <div class="feature-item">
              <h2 class="feature-title">Nội dung</h2>
              <p class="feature-text">
                Tăng lưu trọng tìm kiếm và chuyển đổi khách truy cập mới thành thành người, đó khỏng lý lộ chuyển đổi và tạo khách hàng tiềm năng có chất lượng để chia sẻ thương hiệu vậy dựng mới quan hệ.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const isOpen = ref(false)

// Kiểm tra nếu người dùng vừa đăng nhập
const checkAndShowModal = () => {
  if (typeof window !== 'undefined') {
    const showWelcome = sessionStorage.getItem('showWelcomeModal')
    if (showWelcome === 'true') {
      isOpen.value = true
      sessionStorage.removeItem('showWelcomeModal')
    }
  }
}

const closeModal = () => {
  isOpen.value = false
}

// Expose method để component khác gọi được
defineExpose({
  show: () => { isOpen.value = true },
  hide: closeModal,
  checkAndShow: checkAndShowModal
})

// Tự động check khi component mount
onMounted(() => {
  checkAndShowModal()
})
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-content {
  background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
  border-radius: 12px;
  max-width: 480px;
  width: 85%;
  max-height: 85vh;
  overflow-y: auto;
  position: relative;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.9);
  animation: slideUp 0.4s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.close-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  background: none;
  border: none;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #999;
  transition: all 0.2s ease;
  z-index: 10;
  border-radius: 50%;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.close-btn svg {
  width: 24px;
  height: 24px;
}

.modal-body {
  padding: 40px;
}

.header-section {
  margin-bottom: 30px;
  text-align: center;
}

.brand-name {
  color: #ff9900;
  font-size: 32px;
  font-weight: 700;
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.brand-subtitle {
  color: #999;
  font-size: 14px;
  margin: 5px 0 0 0;
  font-weight: 500;
}

.content-section {
  margin-bottom: 30px;
}

.intro-text {
  color: #bbb;
  font-size: 14px;
  line-height: 1.6;
  margin: 0;
}

.feature-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.feature-item {
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border-left: 3px solid #ff9900;
}

.feature-title {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 8px 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.feature-text {
  color: #aaa;
  font-size: 13px;
  line-height: 1.6;
  margin: 0;
}

/* Scrollbar styling */
.modal-content::-webkit-scrollbar {
  width: 8px;
}

.modal-content::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
}

.modal-content::-webkit-scrollbar-thumb {
  background: rgba(255, 153, 0, 0.5);
  border-radius: 4px;
}

.modal-content::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 153, 0, 0.8);
}

/* Mobile responsive */
@media (max-width: 768px) {
  .modal-content {
    width: 92%;
    max-height: 85vh;
  }

  .modal-body {
    padding: 32px 24px;
  }

  .brand-name {
    font-size: 28px;
  }

  .brand-subtitle {
    font-size: 13px;
  }

  .intro-text {
    font-size: 13px;
  }

  .feature-item {
    padding: 12px;
  }

  .feature-title {
    font-size: 15px;
  }

  .feature-text {
    font-size: 12px;
    line-height: 1.5;
  }
}

/* Small phones */
@media (max-width: 480px) {
  .modal-overlay {
    padding: 16px;
  }

  .modal-content {
    width: 100%;
    max-height: 88vh;
    border-radius: 8px;
  }

  .close-btn {
    top: 16px;
    right: 16px;
    width: 28px;
    height: 28px;
  }

  .close-btn svg {
    width: 20px;
    height: 20px;
  }

  .modal-body {
    padding: 24px 16px;
  }

  .header-section {
    margin-bottom: 24px;
  }

  .brand-name {
    font-size: 22px;
  }

  .brand-subtitle {
    font-size: 12px;
    margin-top: 2px;
  }

  .intro-text {
    font-size: 12px;
    line-height: 1.5;
  }

  .feature-section {
    gap: 12px;
  }

  .feature-item {
    padding: 10px;
    border-left-width: 2px;
  }

  .feature-title {
    font-size: 13px;
    margin-bottom: 6px;
  }

  .feature-text {
    font-size: 11px;
    line-height: 1.5;
  }
}

/* Extra small phones */
@media (max-width: 360px) {
  .modal-body {
    padding: 20px 12px;
  }

  .brand-name {
    font-size: 20px;
  }

  .header-section {
    margin-bottom: 20px;
  }

  .intro-text {
    font-size: 11px;
  }

  .feature-item {
    padding: 8px;
  }

  .feature-title {
    font-size: 12px;
    margin-bottom: 4px;
  }

  .feature-text {
    font-size: 10px;
  }
}
</style>
