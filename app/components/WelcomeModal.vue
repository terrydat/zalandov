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
  background: #2c3e50;
  color: #ecf0f1;
  border-radius: 10px;
  padding: 2rem;
  width: 95%; /* Điều chỉnh lại chiều rộng */
  max-width: 500px; /* Giảm max-width */
  position: relative;
  animation: slideIn 0.3s ease;
  box-sizing: border-box; /* Đảm bảo padding không làm tăng width */
  max-height: 90vh; /* Thêm chiều cao tối đa và scroll */
  overflow-y: auto;
}

@keyframes slideIn {
  from {
    transform: translateY(-30px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.close-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: none;
  border: none;
  color: #ecf0f1;
  font-size: 1.5rem;
  cursor: pointer;
  width: 32px;
  height: 32px;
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
  text-align: center;
}

.header-section {
  margin-bottom: 1.5rem;
}

.brand-name {
  font-size: 2.5rem;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 2px;
  margin: 0;
}

.brand-subtitle {
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #95a5a6;
  margin: 0;
}

.content-section, .feature-section {
  text-align: left;
}

.intro-text {
  color: #bdc3c7;
  margin-bottom: 2rem;
}

.feature-item {
  margin-bottom: 1.5rem;
}

.feature-title {
  font-size: 1.2rem;
  color: #3498db;
  margin-bottom: 0.5rem;
}

.feature-text {
  color: #bdc3c7;
  line-height: 1.6;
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
