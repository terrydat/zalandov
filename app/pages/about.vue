<template>
  <UserLayout hide-header>
    <div class="about-container">
      <!-- Header with Logo and Close Button -->
      <div class="about-header">
        <div class="header-logo">
          <img src="~/assets/images/logo.png" alt="logo" class="logo-icon">
        </div>
        <button class="close-button" @click="goBack">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <!-- Main Content Area -->
      <div class="about-content">
        <div class="about-card">
          <!-- Logo Section -->
          <div class="logo-section">
            <img src="~/assets/images/logo.png" alt="logo" class="logo-icon">
          </div>

          <!-- Introduction Text -->
          <div class="intro-text">
            zalando outlet có trách nhiệm cập nhật nền tảng thường xuyên vì những lý do sau để đảm bảo chúng tôi có được một nơi đáng tin cậy:
          </div>

          <!-- Content Sections -->
          <div class="content-sections">
            <!-- Bảo vệ Section -->
            <div class="content-section">
              <h2 class="section-title">Bảo vệ</h2>
              <p class="section-text">
                Tăng cường bảo mật internet, ngăn chặn lưu lượng truy cập tự động từ các công cụ hack, spam, kẻ mạo danh và bot, xử lý các lỗ hổng từ nền tảng hoặc plugin lỗi thời để ngăn chặn các cuộc tấn công, vi phạm dữ liệu hoặc gián đoạn dịch vụ.
              </p>
            </div>

            <!-- Thiết kế Section -->
            <div class="content-section">
              <h2 class="section-title">Thiết kế</h2>
              <p class="section-text">
                Cải thiện thiết kế và tính thân thiện với người dùng, cung cấp nội dung dễ tiếp cận và hấp dẫn, một nền tảng lỗi thời hoặc khó điều hướng có thể khiến người dùng tránh xa. Bằng cách cập nhật thiết kế và áp dụng các biện pháp an toàn web, chúng tôi sẽ ngay lập tức thu hút những người dùng tiềm năng và tăng sự hài lòng.
              </p>
            </div>

            <!-- Nội dung Section -->
            <div class="content-section">
              <h2 class="section-title">Nội dung</h2>
              <p class="section-text">
                Tăng lưu lượng tìm kiếm và chuyển đổi khách truy cập mới thành người dùng, đo lường tỷ lệ chuyển đổi và tạo khách hàng tiềm năng có chất lượng để chia sẻ thương hiệu và xây dựng mối quan hệ.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </UserLayout>
</template>

<script setup lang="ts">
const router = useRouter()

const goBack = () => {
  router.back()
}

definePageMeta({
  layout: false
})
</script>

<style scoped>
.about-container {
  min-height: 100vh;
  background: #00796B;
  position: relative;
  overflow-x: hidden;
}

/* Header */
.about-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #00796B;
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-icon {
  /* width: 28px; */
  height: 28px;
  object-fit: contain;
}

.header-logo-text {
  display: flex;
  flex-direction: column;
}

.logo-main {
  font-size: 14px;
  font-weight: 600;
  color: white;
}

.logo-sub {
  font-size: 10px;
  color: white;
  opacity: 0.8;
}

.close-button {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.3s;
}

.close-button:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* Main Content */
.about-content {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: calc(100vh - 120px);
  padding: 20px 16px;
  position: relative;
}

/* Background Pattern */
.about-content::before {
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
      transparent 35px,
      rgba(255, 255, 255, 0.03) 35px,
      rgba(255, 255, 255, 0.03) 70px
    );
  pointer-events: none;
  z-index: 0;
}

/* About Card */
.about-card {
  position: relative;
  width: 100%;
  max-width: 420px;
  background: linear-gradient(135deg, #2a2a2a 0%, #1f1f1f 100%);
  border-radius: 20px;
  padding: 32px 24px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
  z-index: 2;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

/* Logo Section */
.logo-section {
  text-align: center;
  margin-bottom: 32px;
}

.golden-logo {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 16px;
}

.brand-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.brand-name {
  font-size: 32px;
  font-weight: 600;
  color: #FFD700;
  margin: 0;
  letter-spacing: 1.5px;
  text-transform: lowercase;
}

.brand-subtitle {
  font-size: 18px;
  color: #FFD700;
  margin: 0;
  opacity: 0.95;
  text-transform: lowercase;
  letter-spacing: 0.5px;
}

/* Intro Text */
.intro-text {
  color: rgba(255, 255, 255, 0.85);
  font-size: 15px;
  line-height: 1.7;
  margin-bottom: 28px;
  text-align: justify;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

/* Content Sections */
.content-sections {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.content-section {
  color: rgba(255, 255, 255, 0.9);
}

.section-title {
  font-size: 22px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.95);
  margin: 0 0 14px 0;
  letter-spacing: 0.5px;
}

.section-text {
  font-size: 14px;
  line-height: 1.8;
  margin: 0;
  text-align: justify;
  color: rgba(255, 255, 255, 0.8);
}

@media (max-width: 768px) {
  .about-content {
    padding: 16px;
  }

  .about-card {
    width: 100%;
    max-width: 100%;
    padding: 24px 20px;
  }

  .brand-name {
    font-size: 24px;
  }

  .brand-subtitle {
    font-size: 14px;
  }

  .intro-text {
    font-size: 14px;
  }

  .section-title {
    font-size: 18px;
  }

  .section-text {
    font-size: 13px;
  }
}
</style>
