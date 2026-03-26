<template>
  <AdminLayout>
    <div class="users-page">
      <div class="page-header">
        <h2>Quản lý người dùng</h2>
        <div class="header-actions">
          <label class="limit-label">
            Hiển thị
            <select v-model.number="limit" class="limit-select" @change="onLimitChange">
              <option :value="5">5</option>
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
            </select>
            / trang
          </label>
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="Tìm kiếm theo họ tên..." 
            class="search-input"
            @input="handleSearch"
          >
        </div>
      </div>

      <div class="table-container">
        <table class="users-table">
          <thead>
            <tr>
              <th>Họ tên</th>
              <th>Mã giới thiệu</th>
              <th>Số dư</th>
              <th>Quyền</th>
              <th>Ngày tạo</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="6" class="loading-cell">
                <div class="loading-spinner"></div>
                <span>Đang tải...</span>
              </td>
            </tr>
            <tr v-else-if="users.length === 0">
              <td colspan="6" class="empty-cell">
                Không có người dùng nào
              </td>
            </tr>
            <tr v-else v-for="user in users" :key="user.id">
              <td>{{ user.username }}</td>
              <td>
                <code class="referral-code">{{ user.referralCode }}</code>
              </td>
              <td>
                <span class="balance-amount">{{ formatCurrency(user.balance || 0) }}</span>
              </td>
              <td>
                <span class="role-badge" :class="user.role">
                  {{ user.role === 'admin' ? 'Admin' : 'User' }}
                </span>
                <span v-if="user.isLocked" class="status-badge status-badge-locked" title="Tài khoản đã khóa">Khóa</span>
                <span v-if="user.isBlockedOrderSearch" class="status-badge status-badge-blocked" title="Chặn tìm kiếm đơn">Chặn đơn</span>
              </td>
              <td>{{ formatDate(user.createdAt) }}</td>
              <td class="actions-cell">
                <div class="action-dropdown-wrapper">
                  <button
                    :ref="(el) => setDropdownButtonRef(user.id, el)"
                    type="button"
                    class="btn btn-sm btn-dropdown-trigger"
                    :disabled="updating"
                    :class="{ open: openDropdownId === user.id }"
                    @click="toggleDropdown(user.id, $event)"
                  >
                    Hành động
                    <span class="dropdown-chevron">▼</span>
                  </button>
                  <Teleport to="body">
                    <div
                      v-if="openDropdownId === user.id"
                      class="action-dropdown-menu action-dropdown-menu-fixed"
                      :style="dropdownMenuStyle"
                      @click.stop
                    >
                      <button type="button" class="dropdown-item dropdown-item-info" @click="openViewFullInfoModal(user); closeDropdown()">
                        <span class="dropdown-item-icon">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
                        </span>
                        Xem thông tin
                      </button>
                      <button type="button" class="dropdown-item dropdown-item-success" @click="openAddBalanceModal(user); closeDropdown()">
                        <span class="dropdown-item-icon">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        </span>
                        Nạp tiền
                      </button>
                      <button type="button" class="dropdown-item dropdown-item-edit" @click="openEditBalanceModal(user); closeDropdown()">
                        <span class="dropdown-item-icon">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                        </span>
                        Chỉnh sửa số dư
                      </button>
                      <button
                        v-if="user.role !== 'admin'"
                        type="button"
                        class="dropdown-item dropdown-item-primary"
                        @click="toggleRole(user.id, 'admin'); closeDropdown()"
                      >
                        <span class="dropdown-item-icon">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>
                        </span>
                        Thêm Admin
                      </button>
                      <button
                        v-else
                        type="button"
                        class="dropdown-item dropdown-item-warning"
                        @click="toggleRole(user.id, 'user'); closeDropdown()"
                      >
                        <span class="dropdown-item-icon">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>
                        </span>
                        Gỡ Admin
                      </button>
                      <button
                        v-if="user.role !== 'admin'"
                        type="button"
                        :class="user.isLocked ? 'dropdown-item dropdown-item-success' : 'dropdown-item dropdown-item-danger'"
                        @click="toggleLock(user); closeDropdown()"
                      >
                        <span class="dropdown-item-icon">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                        </span>
                        {{ user.isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản' }}
                      </button>
                      <button
                        type="button"
                        :class="user.isBlockedOrderSearch ? 'dropdown-item dropdown-item-success' : 'dropdown-item dropdown-item-warning'"
                        @click="toggleBlockOrderSearch(user); closeDropdown()"
                      >
                        <span class="dropdown-item-icon">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/></svg>
                        </span>
                        {{ user.isBlockedOrderSearch ? 'Bỏ chặn tìm kiếm đơn' : 'Chặn tìm kiếm đơn' }}
                      </button>
                      <button type="button" class="dropdown-item dropdown-item-reward" @click="openRewardOrderModal(user); closeDropdown()">
                        <span class="dropdown-item-icon">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4"/><path d="M4 6v12c0 1.1.9 2 2 2h14v-4"/><path d="M18 12a2 2 0 0 0-2 2c0 1.1.9 2 2 2h4v-4h-2z"/></svg>
                        </span>
                        Đơn hàng thưởng
                      </button>
                      <button type="button" class="dropdown-item dropdown-item-danger" @click="confirmDelete(user); closeDropdown()">
                        <span class="dropdown-item-icon">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                        </span>
                        Xóa
                      </button>
                    </div>
                  </Teleport>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination-wrap">
        <div v-if="total > 0" class="pagination-summary">
          Hiển thị {{ rangeStart }}–{{ rangeEnd }} trong tổng {{ total }} người dùng
        </div>
        <div v-if="totalPages > 1" class="pagination">
          <button 
            @click="changePage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="pagination-btn"
          >
            Trước
          </button>
          <span class="page-info">
            Trang {{ currentPage }} / {{ totalPages }}
          </span>
          <button 
            @click="changePage(currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="pagination-btn"
          >
            Sau
          </button>
        </div>
      </div>

      <!-- Add Balance Modal -->
      <div v-if="addBalanceModal" class="modal-overlay" @click="addBalanceModal = null">
        <div class="modal-content" @click.stop>
          <h3>Nạp tiền</h3>
          <p>Người dùng: <strong>{{ addBalanceModal.username }}</strong></p>
          <p>Số dư hiện tại: <strong>{{ formatCurrency(addBalanceModal.balance || 0) }}</strong></p>
          <div class="modal-form">
            <label>Số tiền nạp ($):</label>
            <input 
              v-model.number="addBalanceAmount" 
              type="number" 
              min="0" 
              step="1000"
              placeholder="Nhập số tiền..."
              class="modal-input"
              @keyup.enter="handleAddBalance"
            >
          </div>
          <div class="modal-actions">
            <button @click="addBalanceModal = null" class="btn btn-secondary">Hủy</button>
            <button @click="handleAddBalance" class="btn btn-success" :disabled="!addBalanceAmount || addBalanceAmount <= 0">
              Nạp tiền
            </button>
          </div>
        </div>
      </div>

      <!-- Edit Balance Modal -->
      <div v-if="editBalanceModal" class="modal-overlay" @click="editBalanceModal = null">
        <div class="modal-content" @click.stop>
          <h3>Chỉnh sửa số dư</h3>
          <p>Người dùng: <strong>{{ editBalanceModal.username }}</strong></p>
          <div class="modal-form">
            <label>Số dư mới ($):</label>
            <input 
              v-model.number="editBalanceAmount" 
              type="number" 
              min="0" 
              step="1000"
              placeholder="Nhập số dư mới..."
              class="modal-input"
              @keyup.enter="handleEditBalance"
            >
          </div>
          <div class="modal-actions">
            <button @click="editBalanceModal = null" class="btn btn-secondary">Hủy</button>
            <button @click="handleEditBalance" class="btn btn-info" :disabled="editBalanceAmount === null || editBalanceAmount < 0">
              Cập nhật
            </button>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div v-if="userToDelete" class="modal-overlay" @click="userToDelete = null">
        <div class="modal-content" @click.stop>
          <h3>Xác nhận xóa</h3>
          <p>Bạn có chắc chắn muốn xóa người dùng <strong>{{ userToDelete.username }}</strong>?</p>
          <div class="modal-actions">
            <button @click="userToDelete = null" class="btn btn-secondary">Hủy</button>
            <button @click="handleDelete" class="btn btn-danger">Xóa</button>
          </div>
        </div>
      </div>

      <!-- Modal Đơn hàng thưởng -->
      <div v-if="rewardOrderModal" class="modal-overlay reward-modal-overlay" @click="rewardOrderModal = null">
        <div class="modal-content modal-content-reward" @click.stop>
          <div class="reward-modal-header">
            <h3 class="reward-modal-title">Đơn hàng thưởng</h3>
            <p class="reward-modal-user">{{ rewardOrderModal.username }}</p>
          </div>
          <div class="reward-modal-body">
            <div class="reward-list-section" v-if="rewardConfigsList.length > 0">
              <h4 class="reward-section-title">Đã đặt</h4>
              <ul class="reward-list">
                <li v-for="c in rewardConfigsList" :key="c.id" class="reward-list-item">
                  <span class="reward-list-text">Đơn #<strong>{{ c.orderNumberInDay }}</strong> → {{ c.productName }}</span>
                  <button type="button" class="btn btn-sm btn-danger btn-reward-remove" :disabled="savingReward" @click="deleteRewardConfig(c.id)">Xóa</button>
                </li>
              </ul>
            </div>
            <div class="reward-form-section">
              <h4 class="reward-section-title">Thêm đơn thưởng</h4>
              <div class="reward-form-grid">
                <div class="reward-form-group">
                  <label class="field-label">Đơn số trong ngày</label>
                  <input v-model.number="rewardOrderNumberInDay" type="number" min="1" class="reward-input" placeholder="VD: 21">
                </div>
                <div class="reward-form-group">
                  <label class="field-label">Cấp độ</label>
                  <select v-model="rewardLevelId" class="reward-select" @change="fetchProductsByLevel">
                    <option value="">Chọn cấp độ</option>
                    <option v-for="v in vipLevels" :key="v.id" :value="v.id">{{ v.name }}</option>
                  </select>
                </div>
                <div class="reward-form-group reward-form-group-full">
                  <label class="field-label">Sản phẩm</label>
                  <select v-model="rewardProductId" class="reward-select" :disabled="!rewardLevelId || productsByLevel.length === 0">
                    <option value="">Chọn sản phẩm</option>
                    <option v-for="p in productsByLevel" :key="p.id" :value="p.id">{{ p.name }} — {{ formatCurrency(p.price) }}</option>
                  </select>
                  <span v-if="rewardLevelId && loadingProducts" class="loading-text">Đang tải...</span>
                  <span v-else-if="rewardLevelId && !loadingProducts && productsByLevel.length === 0" class="hint-text">Không có sản phẩm</span>
                </div>
              </div>
            </div>
          </div>
          <div class="reward-modal-actions">
            <button @click="rewardOrderModal = null" class="btn btn-secondary reward-btn">Đóng</button>
            <button
              @click="submitRewardOrder"
              class="btn btn-success reward-btn"
              :disabled="savingReward || !rewardOrderNumberInDay || !rewardProductId"
            >
              {{ savingReward ? 'Đang lưu...' : 'Thêm đơn hàng thưởng' }}
            </button>
          </div>
        </div>
      </div>

      <!-- View Info Modal (xem + sửa thông tin đầy đủ) -->
      <div v-if="viewFullInfoModal" class="modal-overlay" @click="viewFullInfoEditing ? null : (viewFullInfoModal = null, viewFullInfoDetail = null, viewFullInfoEditing = false)">
        <div class="modal-content modal-content-wide modal-content-scroll" @click.stop>
          <h3>Thông tin người dùng</h3>
          <div v-if="viewFullInfoDetail" class="full-info-modal">
            <!-- Chế độ xem -->
            <template v-if="!viewFullInfoEditing">
              <!-- Thông tin tài khoản -->
              <section class="info-section">
                <h4 class="info-section-title">
                  <span class="info-section-icon info-section-icon-user">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  </span>
                  Tài khoản
                </h4>
                <div class="info-grid">
                  <div class="info-row">
                    <span class="info-label">Họ tên</span>
                    <span>{{ viewFullInfoDetail.username }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Mã giới thiệu</span>
                    <code>{{ viewFullInfoDetail.referralCode || '—' }}</code>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Được giới thiệu bởi</span>
                    <span>{{ viewFullInfoDetail.referredBy || '—' }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Quyền</span>
                    <span class="role-badge" :class="viewFullInfoDetail.role">{{ viewFullInfoDetail.role === 'admin' ? 'Admin' : 'User' }}</span>
                  </div>
                <div class="info-row">
                  <span class="info-label">Cấp độ VIP</span>
                  <span>{{ getVipLevelLabel(viewFullInfoDetail.level) }}</span>
                </div>
                  <div class="info-row">
                    <span class="info-label">Ngày tạo</span>
                    <span>{{ formatDate(viewFullInfoDetail.createdAt) }}</span>
                  </div>
                </div>
              </section>

              <section class="info-section">
                <h4 class="info-section-title">
                  <span class="info-section-icon info-section-icon-balance">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                  </span>
                  Số dư
                </h4>
                <div class="info-grid">
                  <div class="info-row info-row-balance">
                    <span class="info-label">Số dư hiện tại</span>
                    <span class="balance-amount">{{ formatCurrency(viewFullInfoDetail.balance || 0) }}</span>
                  </div>
                </div>
              </section>

              <section class="info-section">
                <h4 class="info-section-title">
                  <span class="info-section-icon info-section-icon-wallet">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M6 14h.01M10 14h.01M14 14h.01M18 14h.01"/></svg>
                  </span>
                  Ví & ngân hàng
                </h4>
                <div class="info-grid">
                  <template v-if="viewFullInfoDetail.bankAccount">
                    <div class="info-row">
                      <span class="info-label">Ngân hàng</span>
                      <span>{{ viewFullInfoDetail.bankAccount.bankName || '—' }}</span>
                    </div>
                    <div class="info-row">
                      <span class="info-label">Số tài khoản</span>
                      <code>{{ viewFullInfoDetail.bankAccount.accountNumber || '—' }}</code>
                    </div>
                    <div class="info-row">
                      <span class="info-label">Chủ tài khoản</span>
                      <span>{{ viewFullInfoDetail.bankAccount.accountHolder || '—' }}</span>
                    </div>
                    <div class="info-row" v-if="viewFullInfoDetail.bankAccount.branch">
                      <span class="info-label">Chi nhánh</span>
                      <span>{{ viewFullInfoDetail.bankAccount.branch }}</span>
                    </div>
                  </template>
                  <template v-if="viewFullInfoDetail.usdtWallet">
                    <div class="info-row info-row-usdt">
                      <span class="info-label">Ví USDT</span>
                      <span class="usdt-network">{{ viewFullInfoDetail.usdtWallet.network || 'TRC20' }}</span>
                    </div>
                    <div class="info-row">
                      <span class="info-label">Địa chỉ ví</span>
                      <code class="wallet-address">{{ viewFullInfoDetail.usdtWallet.address || '—' }}</code>
                    </div>
                  </template>
                  <div v-if="!viewFullInfoDetail.bankAccount && !viewFullInfoDetail.usdtWallet" class="info-row info-row-empty">Chưa cập nhật ví hoặc ngân hàng</div>
                </div>
              </section>

              <section class="info-section">
                <h4 class="info-section-title">
                  <span class="info-section-icon info-section-icon-lock">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  </span>
                  Bảo mật
                </h4>
                <div class="info-grid">
                  <div class="info-row">
                    <span class="info-label">Mật khẩu (đã mã hóa)</span>
                    <code class="password-hash">{{ viewFullInfoDetail.password || '—' }}</code>
                  </div>
                </div>
              </section>
            </template>

            <!-- Chế độ chỉnh sửa -->
            <template v-else>
              <form class="edit-full-info-form" @submit.prevent="saveUserFullInfo">
                <section class="info-section">
                  <h4 class="info-section-title">Tài khoản</h4>
                  <div class="form-grid">
                    <label class="form-label">Họ tên</label>
                    <input v-model="editForm.username" type="text" class="modal-input" required minlength="2" placeholder="Họ tên đầy đủ">
                    <label class="form-label">Mã giới thiệu</label>
                    <code class="form-readonly">{{ viewFullInfoDetail?.referralCode || '—' }}</code>
                    <label class="form-label">Được giới thiệu bởi</label>
                    <input v-model="editForm.referredBy" type="text" class="modal-input" placeholder="Mã giới thiệu người mời">
                    <label class="form-label">Quyền</label>
                    <select v-model="editForm.role" class="modal-input">
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                    <label class="form-label">Cấp độ VIP</label>
                    <select v-model="editForm.level" class="modal-input">
                      <option value="">— Chọn cấp độ —</option>
                      <option v-for="vip in vipLevels" :key="vip.id" :value="vip.id">
                        {{ vip.emoji || '🛡️' }} {{ vip.name }} ({{ vip.shieldText }})
                      </option>
                    </select>
                  </div>
                </section>
                <section class="info-section">
                  <h4 class="info-section-title">Số dư</h4>
                  <div class="form-grid">
                    <label class="form-label">Số dư ($)</label>
                    <input v-model.number="editForm.balance" type="number" class="modal-input" min="0" step="0.01">
                  </div>
                </section>
                <section class="info-section">
                  <h4 class="info-section-title">Ví & ngân hàng</h4>
                  <div class="form-grid">
                    <label class="form-label">Tên ngân hàng</label>
                    <input v-model="editForm.bankAccount.bankName" type="text" class="modal-input" placeholder="VD: Vietcombank">
                    <label class="form-label">Số tài khoản</label>
                    <input v-model="editForm.bankAccount.accountNumber" type="text" class="modal-input" placeholder="Số tài khoản">
                    <label class="form-label">Chủ tài khoản</label>
                    <input v-model="editForm.bankAccount.accountHolder" type="text" class="modal-input" placeholder="Tên chủ tài khoản">
                    <label class="form-label">Chi nhánh</label>
                    <input v-model="editForm.bankAccount.branch" type="text" class="modal-input" placeholder="Chi nhánh (tùy chọn)">
                    <label class="form-label">Mạng USDT</label>
                    <select v-model="editForm.usdtWallet.network" class="modal-input">
                      <option value="TRC20">TRC20</option>
                      <option value="ERC20">ERC20</option>
                      <option value="BEP20">BEP20</option>
                    </select>
                    <label class="form-label">Địa chỉ ví USDT</label>
                    <input v-model="editForm.usdtWallet.address" type="text" class="modal-input" placeholder="Địa chỉ ví">
                  </div>
                </section>
                <section class="info-section">
                  <h4 class="info-section-title">Đổi mật khẩu (tùy chọn)</h4>
                  <div class="form-grid">
                    <label class="form-label">Mật khẩu mới</label>
                    <input v-model="editForm.newPassword" type="password" class="modal-input" placeholder="Để trống nếu không đổi" minlength="6" autocomplete="new-password">
                  </div>
                </section>
              </form>
            </template>
          </div>
          <div v-else class="loading-cell">
            <div class="loading-spinner"></div>
            <span>Đang tải...</span>
          </div>
          <div class="modal-actions">
            <template v-if="viewFullInfoDetail">
              <button v-if="!viewFullInfoEditing" type="button" @click="startEditFullInfo" class="btn btn-info">Chỉnh sửa</button>
              <template v-else>
                <button type="button" @click="cancelEditFullInfo" class="btn btn-secondary">Hủy</button>
                <button type="button" @click="saveUserFullInfo" class="btn btn-success" :disabled="viewFullInfoSaving">
                  {{ viewFullInfoSaving ? 'Đang lưu...' : 'Lưu' }}
                </button>
              </template>
            </template>
            <button type="button" @click="viewFullInfoModal = null; viewFullInfoDetail = null; viewFullInfoEditing = false" class="btn btn-secondary">Đóng</button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
const toast = useToast()
const users = ref<any[]>([])
const loading = ref(true)
const updating = ref(false)
const searchQuery = ref('')
const currentPage = ref(1)
const totalPages = ref(1)
const total = ref(0)
const limit = ref(10)
const userToDelete = ref<any>(null)
const addBalanceModal = ref<any>(null)
const editBalanceModal = ref<any>(null)
const addBalanceAmount = ref<number | null>(null)
const editBalanceAmount = ref<number | null>(null)

// Dropdown
const openDropdownId = ref<string | null>(null)
const dropdownButtonRefs = ref<Record<string, HTMLElement | null>>({})
const setDropdownButtonRef = (userId: string, el: unknown) => {
  if (el) dropdownButtonRefs.value[userId] = el as HTMLElement
  else delete dropdownButtonRefs.value[userId]
}
const dropdownMenuStyle = computed(() => {
  const id = openDropdownId.value
  if (!id) return {}
  const btn = dropdownButtonRefs.value[id]
  if (!btn) return {}
  const rect = btn.getBoundingClientRect()
  return {
    position: 'fixed',
    top: `${rect.bottom + 4}px`,
    left: `${rect.left}px`,
    minWidth: '260px'
  }
})

// Đơn hàng thưởng
const rewardOrderModal = ref<any>(null)
const rewardConfigsList = ref<any[]>([])
const rewardOrderNumberInDay = ref<number>(21)
const rewardLevelId = ref<string>('')
const rewardProductId = ref<string>('')
const productsByLevel = ref<any[]>([])
const loadingProducts = ref(false)
const savingReward = ref(false)

// Cấp độ VIP (quản lý cấp độ)
const vipLevels = ref<any[]>([])

// View info modal (đầy đủ)
const viewFullInfoModal = ref<any>(null)
const viewFullInfoDetail = ref<any>(null)
const viewFullInfoEditing = ref(false)
const viewFullInfoSaving = ref(false)
const editForm = ref<{
  username: string
  referredBy: string
  role: string
  level: string
  balance: number
  bankAccount: { bankName: string; accountNumber: string; accountHolder: string; branch: string }
  usdtWallet: { address: string; network: string }
  newPassword: string
}>({
  username: '',
  referredBy: '',
  role: 'user',
  level: '',
  balance: 0,
  bankAccount: { bankName: '', accountNumber: '', accountHolder: '', branch: '' },
  usdtWallet: { address: '', network: 'TRC20' },
  newPassword: ''
})

// Lấy danh sách người dùng
const fetchUsers = async () => {
  loading.value = true
  try {
    const response = await $fetch('/api/admin/users', {
      params: {
        page: currentPage.value,
        limit: limit.value,
        search: searchQuery.value
      },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      users.value = response.data.users
      totalPages.value = response.data.totalPages
      total.value = response.data.total ?? 0
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi tải danh sách người dùng')
  } finally {
    loading.value = false
  }
}

// Tìm kiếm với debounce
let searchTimeout: NodeJS.Timeout
const handleSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    fetchUsers()
  }, 500)
}

// Đổi trang
const changePage = (page: number) => {
  currentPage.value = page
  fetchUsers()
}

// Đổi limit: về trang 1 và tải lại
const onLimitChange = () => {
  currentPage.value = 1
  fetchUsers()
}

// Hiển thị khoảng bản ghi (vd: 1–10 trong 25)
const rangeStart = computed(() => {
  if (total.value === 0) return 0
  return (currentPage.value - 1) * limit.value + 1
})
const rangeEnd = computed(() => {
  const end = currentPage.value * limit.value
  return Math.min(end, total.value)
})

// Chuyển đổi quyền
const toggleRole = async (userId: string, role: 'admin' | 'user') => {
  updating.value = true
  try {
    const response = await $fetch(`/api/admin/users/${userId}/role`, {
      method: 'PUT',
      body: { role },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success(`Đã ${role === 'admin' ? 'thêm' : 'gỡ'} quyền admin thành công`)
      fetchUsers()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra')
  } finally {
    updating.value = false
  }
}

// Khóa / mở khóa tài khoản (không đăng nhập được)
const toggleLock = async (user: any) => {
  if (user.role === 'admin') return
  updating.value = true
  try {
    const isLocked = !user.isLocked
    const response = await $fetch(`/api/admin/users/${user.id}/lock`, {
      method: 'PUT',
      body: { isLocked },
      headers: { 'Authorization': `Bearer ${useCookie('auth-token').value}` }
    })
    if (response.success) {
      toast.success(isLocked ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản')
      fetchUsers()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra')
  } finally {
    updating.value = false
  }
}

// Chặn / bỏ chặn tìm kiếm đơn hàng
const toggleBlockOrderSearch = async (user: any) => {
  updating.value = true
  try {
    const isBlockedOrderSearch = !user.isBlockedOrderSearch
    const response = await $fetch(`/api/admin/users/${user.id}/block-order-search`, {
      method: 'PUT',
      body: { isBlockedOrderSearch },
      headers: { 'Authorization': `Bearer ${useCookie('auth-token').value}` }
    })
    if (response.success) {
      toast.success(isBlockedOrderSearch ? 'Đã chặn tìm kiếm đơn' : 'Đã bỏ chặn tìm kiếm đơn')
      fetchUsers()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra')
  } finally {
    updating.value = false
  }
}

// Xác nhận xóa
const confirmDelete = (user: any) => {
  userToDelete.value = user
}

// Xóa người dùng
const handleDelete = async () => {
  if (!userToDelete.value) return
  
  updating.value = true
  try {
    const response = await $fetch(`/api/admin/users/${userToDelete.value.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })
    
    if (response.success) {
      toast.success('Đã xóa người dùng thành công')
      userToDelete.value = null
      fetchUsers()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi xóa người dùng')
  } finally {
    updating.value = false
  }
}

// Format ngày
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Format tiền tệ
const formatCurrency = (amount: number) => {
  return '$' + new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

// Mở modal nạp tiền
const openAddBalanceModal = (user: any) => {
  addBalanceModal.value = user
  addBalanceAmount.value = null
}

// Mở modal chỉnh sửa số dư
const openEditBalanceModal = (user: any) => {
  editBalanceModal.value = user
  editBalanceAmount.value = user.balance || 0
}

// Dropdown
let dropdownCloseHandler: (() => void) | null = null
const toggleDropdown = (userId: string, _ev?: Event) => {
  if (openDropdownId.value === userId) {
    openDropdownId.value = null
    if (dropdownCloseHandler) {
      document.removeEventListener('click', dropdownCloseHandler)
      dropdownCloseHandler = null
    }
    return
  }
  if (dropdownCloseHandler) {
    document.removeEventListener('click', dropdownCloseHandler)
  }
  openDropdownId.value = userId
  nextTick(() => {
    dropdownCloseHandler = () => {
      openDropdownId.value = null
      document.removeEventListener('click', dropdownCloseHandler!)
      dropdownCloseHandler = null
    }
    setTimeout(() => document.addEventListener('click', dropdownCloseHandler!), 0)
  })
}
const closeDropdown = () => {
  openDropdownId.value = null
  if (dropdownCloseHandler) {
    document.removeEventListener('click', dropdownCloseHandler)
    dropdownCloseHandler = null
  }
}

// Đơn hàng thưởng: mở modal, load cấp độ và danh sách đơn thưởng đã đặt
async function openRewardOrderModal(user: any) {
  rewardOrderModal.value = { ...user }
  rewardConfigsList.value = []
  rewardOrderNumberInDay.value = 21
  rewardLevelId.value = ''
  rewardProductId.value = ''
  productsByLevel.value = []
  const token = useCookie('auth-token').value
  try {
    const [vipRes, configRes] = await Promise.all([
      $fetch('/api/admin/vip-levels', { headers: { Authorization: `Bearer ${token}` } }),
      $fetch('/api/admin/reward-orders', { params: { userId: user.id }, headers: { Authorization: `Bearer ${token}` } })
    ])
    if (vipRes?.success && vipRes.data) vipLevels.value = vipRes.data
    if (configRes?.success && Array.isArray(configRes.data)) rewardConfigsList.value = configRes.data
  } catch (_) {
    const res = await $fetch('/api/admin/vip-levels', { headers: { Authorization: `Bearer ${token}` } })
    if (res?.success && res.data) vipLevels.value = res.data
  }
}

async function fetchProductsByLevel() {
  if (!rewardLevelId.value) {
    productsByLevel.value = []
    return
  }
  loadingProducts.value = true
  try {
    const res = await $fetch('/api/admin/products', {
      params: { levelId: rewardLevelId.value },
      headers: { Authorization: `Bearer ${useCookie('auth-token').value}` }
    })
    if (res?.success && res.data) productsByLevel.value = res.data
    else productsByLevel.value = []
    if (!productsByLevel.value.some((p: any) => p.id === rewardProductId.value)) rewardProductId.value = ''
  } finally {
    loadingProducts.value = false
  }
}

async function submitRewardOrder() {
  if (!rewardOrderModal.value?.id || !rewardOrderNumberInDay.value || !rewardProductId.value) return
  savingReward.value = true
  try {
    const res = await $fetch('/api/admin/reward-orders', {
      method: 'POST',
      body: {
        userId: rewardOrderModal.value.id,
        orderNumberInDay: rewardOrderNumberInDay.value,
        productId: rewardProductId.value
      },
      headers: { Authorization: `Bearer ${useCookie('auth-token').value}` }
    })
    if (res?.success) {
      toast.success('Đã thêm đơn hàng thưởng')
      rewardOrderNumberInDay.value = 21
      rewardLevelId.value = ''
      rewardProductId.value = ''
      productsByLevel.value = []
      const configRes = await $fetch('/api/admin/reward-orders', {
        params: { userId: rewardOrderModal.value.id },
        headers: { Authorization: `Bearer ${useCookie('auth-token').value}` }
      })
      if (configRes?.success && Array.isArray(configRes.data)) rewardConfigsList.value = configRes.data
    }
  } catch (e: any) {
    toast.error(e?.data?.message || 'Không thể lưu đơn hàng thưởng')
  } finally {
    savingReward.value = false
  }
}

async function deleteRewardConfig(id: string) {
  if (!rewardOrderModal.value?.id) return
  savingReward.value = true
  try {
    await $fetch(`/api/admin/reward-orders/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${useCookie('auth-token').value}` }
    })
    toast.success('Đã xóa đơn hàng thưởng')
    const configRes = await $fetch('/api/admin/reward-orders', {
      params: { userId: rewardOrderModal.value.id },
      headers: { Authorization: `Bearer ${useCookie('auth-token').value}` }
    })
    if (configRes?.success && Array.isArray(configRes.data)) rewardConfigsList.value = configRes.data
  } catch (e: any) {
    toast.error(e?.data?.message || 'Không thể xóa')
  } finally {
    savingReward.value = false
  }
}

// Xem thông tin (đầy đủ, bao gồm mật khẩu)
const openViewFullInfoModal = async (user: any) => {
  viewFullInfoModal.value = user
  viewFullInfoDetail.value = null
  viewFullInfoEditing.value = false
  try {
    const response = await $fetch(`/api/admin/users/${user.id}?includePassword=true`, {
      headers: { 'Authorization': `Bearer ${useCookie('auth-token').value}` }
    })
    if (response?.success && response?.data) {
      viewFullInfoDetail.value = response.data
    }
  } catch (e: any) {
    toast.error(e.data?.message || 'Không thể tải thông tin')
    viewFullInfoModal.value = null
  }
}

// Mở chế độ chỉnh sửa trong modal xem thông tin
const startEditFullInfo = () => {
  const d = viewFullInfoDetail.value
  if (!d) return
  const levelId = d.level || ''
  const levelToUse = vipLevels.value.some((v: any) => v.id === levelId) ? levelId : (vipLevels.value[0]?.id ?? '')
  editForm.value = {
    username: d.username || '',
    referredBy: d.referredBy || '',
    role: d.role || 'user',
    level: levelToUse,
    balance: d.balance ?? 0,
    bankAccount: d.bankAccount ? {
      bankName: d.bankAccount.bankName || '',
      accountNumber: d.bankAccount.accountNumber || '',
      accountHolder: d.bankAccount.accountHolder || '',
      branch: d.bankAccount.branch || ''
    } : { bankName: '', accountNumber: '', accountHolder: '', branch: '' },
    usdtWallet: d.usdtWallet ? {
      address: d.usdtWallet.address || '',
      network: d.usdtWallet.network || 'TRC20'
    } : { address: '', network: 'TRC20' },
    newPassword: ''
  }
  viewFullInfoEditing.value = true
}

// Hủy chỉnh sửa
const cancelEditFullInfo = () => {
  viewFullInfoEditing.value = false
}

// Lưu thông tin đã chỉnh sửa
const saveUserFullInfo = async () => {
  const user = viewFullInfoModal.value
  const id = user?.id
  if (!id) return
  viewFullInfoSaving.value = true
  try {
    const f = editForm.value
    const body: any = {
      username: f.username.trim(),
      referredBy: f.referredBy.trim() || undefined,
      role: f.role,
      level: f.level?.trim() || null,
      balance: f.balance
    }
    if (f.bankAccount.bankName || f.bankAccount.accountNumber || f.bankAccount.accountHolder) {
      body.bankAccount = f.bankAccount
    } else {
      body.bankAccount = null
    }
    if (f.usdtWallet.address) {
      body.usdtWallet = f.usdtWallet
    } else {
      body.usdtWallet = null
    }
    if (f.newPassword.trim()) {
      body.newPassword = f.newPassword.trim()
    }
    const response = await $fetch(`/api/admin/users/${id}`, {
      method: 'PUT',
      body,
      headers: { 'Authorization': `Bearer ${useCookie('auth-token').value}` }
    })
    if (response?.success) {
      toast.success('Đã cập nhật thông tin')
      viewFullInfoEditing.value = false
      const res = await $fetch(`/api/admin/users/${id}?includePassword=true`, {
        headers: { 'Authorization': `Bearer ${useCookie('auth-token').value}` }
      })
      if (res?.success && res?.data) {
        viewFullInfoDetail.value = res.data
      }
      fetchUsers()
    }
  } catch (e: any) {
    toast.error(e.data?.message || 'Không thể cập nhật')
  } finally {
    viewFullInfoSaving.value = false
  }
}

// Xử lý nạp tiền
const handleAddBalance = async () => {
  if (!addBalanceModal.value || !addBalanceAmount.value || addBalanceAmount.value <= 0) {
    return
  }

  updating.value = true
  try {
    const response = await $fetch(`/api/admin/users/${addBalanceModal.value.id}/balance/add`, {
      method: 'POST',
      body: { amount: addBalanceAmount.value },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })

    if (response.success) {
      toast.success(response.message)
      addBalanceModal.value = null
      addBalanceAmount.value = null
      fetchUsers()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi nạp tiền')
  } finally {
    updating.value = false
  }
}

// Xử lý chỉnh sửa số dư
const handleEditBalance = async () => {
  if (!editBalanceModal.value || editBalanceAmount.value === null || editBalanceAmount.value < 0) {
    return
  }

  updating.value = true
  try {
    const response = await $fetch(`/api/admin/users/${editBalanceModal.value.id}/balance/update`, {
      method: 'PUT',
      body: { balance: editBalanceAmount.value },
      headers: {
        'Authorization': `Bearer ${useCookie('auth-token').value}`
      }
    })

    if (response.success) {
      toast.success(response.message)
      editBalanceModal.value = null
      editBalanceAmount.value = null
      fetchUsers()
    }
  } catch (error: any) {
    toast.error(error.data?.message || 'Có lỗi xảy ra khi cập nhật số dư')
  } finally {
    updating.value = false
  }
}

// Hiển thị nhãn cấp độ VIP (level = id cấp độ trong quản lý cấp độ)
const getVipLevelLabel = (levelId: string | null | undefined) => {
  if (!levelId) return '—'
  const vip = vipLevels.value.find((v: any) => v.id === levelId)
  if (vip) return `${vip.emoji || '🛡️'} ${vip.name} (${vip.shieldText})`
  return '—'
}

// Lấy danh sách cấp độ VIP (quản lý cấp độ)
const fetchVipLevels = async () => {
  try {
    const response = await $fetch('/api/admin/vip-levels', {
      headers: { 'Authorization': `Bearer ${useCookie('auth-token').value}` }
    })
    if (response?.success && response?.data) {
      vipLevels.value = (response.data as any[]).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
    }
  } catch {
    vipLevels.value = []
  }
}

onMounted(() => {
  fetchUsers()
  fetchVipLevels()
})

definePageMeta({
  layout: false,
  middleware: 'admin'
})
</script>

<style scoped>
.users-page {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem 2rem;
  margin-bottom: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.page-header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a1a1a;
}

.header-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}

.limit-label {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: #555;
}

.limit-select {
  padding: 0.5rem 0.6rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  background: white;
  cursor: pointer;
  min-width: 4rem;
}

.limit-select:focus {
  outline: none;
  border-color: #00796B;
}

.search-input {
  padding: 0.75rem 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  width: 300px;
  transition: border-color 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #00796B;
}

.table-container {
  background: white;
  border-radius: 1rem;
  overflow-x: auto;
  overflow-y: visible;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  -webkit-overflow-scrolling: touch;
}

.actions-cell {
  overflow: visible;
  vertical-align: middle;
  white-space: nowrap;
}

.users-table {
  width: 100%;
  min-width: 800px;
  border-collapse: collapse;
}

.users-table thead {
  background: #f8f9fa;
}

.users-table th {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #666;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.users-table td {
  padding: 1rem;
  border-top: 1px solid #e0e0e0;
}

.users-table tbody tr:hover {
  background: #f8f9fa;
}

.loading-cell,
.empty-cell {
  text-align: center;
  padding: 3rem !important;
  color: #999;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #00796B;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.referral-code {
  background: #f0f0f0;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-family: monospace;
  font-size: 0.875rem;
}

.role-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.role-badge.admin {
  background: #ffebee;
  color: #c62828;
}

.role-badge.user {
  background: #e3f2fd;
  color: #1565c0;
}

.status-badge {
  display: inline-block;
  margin-left: 0.35rem;
  padding: 0.15rem 0.5rem;
  border-radius: 0.5rem;
  font-size: 0.65rem;
  font-weight: 600;
}
.status-badge-locked {
  background: #ffcdd2;
  color: #b71c1c;
}
.status-badge-blocked {
  background: #fff3e0;
  color: #e65100;
}

/* Action dropdown */
.action-dropdown-wrapper {
  position: relative;
  display: inline-block;
}

.btn-dropdown-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: #00796B;
  color: white;
  padding: 0.5rem 0.85rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  cursor: pointer;
  min-width: 120px;
  justify-content: center;
}

.btn-dropdown-trigger:hover:not(:disabled) {
  background: #005a4f;
}

.btn-dropdown-trigger.open {
  background: #005a4f;
}

.dropdown-chevron {
  font-size: 0.65rem;
  opacity: 0.9;
  transition: transform 0.2s;
}

.btn-dropdown-trigger.open .dropdown-chevron {
  transform: rotate(180deg);
}

.action-dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 0.25rem;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 260px;
  z-index: 500;
  padding: 0.25rem 0;
}

.action-dropdown-menu-fixed {
  position: fixed;
  margin-top: 0;
  z-index: 9999;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  padding: 0.5rem 1rem;
  text-align: left;
  border: none;
  background: none;
  font-size: 0.875rem;
  color: #333;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.dropdown-item-icon {
  display: inline-flex;
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  align-items: center;
  justify-content: center;
}

.dropdown-item:hover {
  background: #f5f5f5;
}

.dropdown-item-info .dropdown-item-icon { color: #1565c0; }
.dropdown-item-info:hover { background: #e3f2fd; color: #0d47a1; }

.dropdown-item-key .dropdown-item-icon { color: #6a1b9a; }
.dropdown-item-key:hover { background: #f3e5f5; color: #4a148c; }

.dropdown-item-success .dropdown-item-icon { color: #2e7d32; }
.dropdown-item-success:hover { background: #e8f5e9; color: #1b5e20; }

.dropdown-item-edit .dropdown-item-icon { color: #0277bd; }
.dropdown-item-edit:hover { background: #e1f5fe; color: #01579b; }

.dropdown-item-primary .dropdown-item-icon { color: #00796b; }
.dropdown-item-primary:hover { background: #e0f2f1; color: #004d40; }

.dropdown-item-warning .dropdown-item-icon { color: #e65100; }
.dropdown-item-warning:hover { background: #fff3e0; color: #bf360c; }

.dropdown-item-danger .dropdown-item-icon { color: #c62828; }
.dropdown-item-danger { color: #b71c1c; }
.dropdown-item-danger:hover { background: #ffebee; color: #c62828; }

.dropdown-item-reward .dropdown-item-icon { color: #6a1b9a; }
.dropdown-item-reward { color: #6a1b9a; font-weight: 500; }
.dropdown-item-reward:hover { background: #f3e5f5; color: #4a148c; }

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.8rem;
}

.btn-primary {
  background: #00796B;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #005a4f;
}

.btn-warning {
  background: #ff9800;
  color: white;
}

.btn-warning:hover:not(:disabled) {
  background: #e68900;
}

.btn-danger {
  background: #f44336;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #d32f2f;
}

.btn-secondary {
  background: #e0e0e0;
  color: #333;
}

.btn-secondary:hover {
  background: #d0d0d0;
}

.btn-success {
  background: #4caf50;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: #45a049;
}

.btn-info {
  background: #2196f3;
  color: white;
}

.btn-info:hover:not(:disabled) {
  background: #1976d2;
}

.balance-amount {
  font-weight: 600;
  color: #00796B;
  font-size: 0.95rem;
}

.modal-form {
  margin: 1.5rem 0;
}

.modal-form label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #333;
}

.modal-input {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
  padding: 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.modal-input:focus {
  outline: none;
  border-color: #00796B;
}

.pagination-wrap {
  margin-top: 1.5rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.pagination-summary {
  font-size: 0.9rem;
  color: #666;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
}

.pagination-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #e0e0e0;
  background: white;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #00796B;
  color: #00796B;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #666;
  font-size: 0.9rem;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 1rem;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
}

.modal-content h3 {
  margin: 0 0 1rem 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.modal-content p {
  margin: 0 0 1.5rem 0;
  color: #666;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.modal-content-wide {
  max-width: 720px;
  width: 95%;
}

/* Reward modal - giao diện & responsive */
.reward-modal-overlay {
  padding: 1rem;
  align-items: flex-start;
  overflow-y: auto;
}

.modal-content-reward {
  max-width: 500px;
  width: 100%;
  margin: auto;
  padding: 0;
  border-radius: 12px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 2rem);
}

.reward-modal-header {
  padding: 1.35rem 1.5rem;
  background: #004D40;
  color: #fff;
}

.reward-modal-title {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  line-height: 1.3;
}

.reward-modal-user {
  margin: 0.5rem 0 0 0;
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.95);
  font-weight: 500;
  padding: 0.35rem 0.6rem 0;
  border-top: 1px solid rgba(255, 255, 255, 0.25);
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.15);
}

.reward-modal-body {
  padding: 1.25rem 1.5rem;
  overflow-y: auto;
  overflow-x: hidden;
  flex: 1;
  min-height: 0;
  min-width: 0;
}

.reward-section-title {
  margin: 0 0 0.75rem 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: #333;
  padding-bottom: 0.35rem;
  border-bottom: 2px solid #e8e8e8;
}

.reward-list-section {
  margin-bottom: 1.25rem;
}

.reward-list {
  list-style: none;
  padding: 0;
  margin: 0;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  max-height: 140px;
  overflow-y: auto;
  background: #fafafa;
}

.reward-list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.6rem 1rem;
  border-bottom: 1px solid #eee;
  font-size: 0.875rem;
  gap: 0.75rem;
  background: white;
}

.reward-list-item:last-child {
  border-bottom: none;
}

.reward-list-item + .reward-list-item {
  border-top: 1px solid #eee;
}

.reward-list-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.btn-reward-remove {
  flex-shrink: 0;
}

.reward-form-section .reward-section-title {
  margin-top: 0.25rem;
}

.reward-form-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.reward-form-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.reward-form-group-full {
  width: 100%;
}

.reward-input,
.reward-select {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
  padding: 0.65rem 0.9rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.9rem;
  background: white;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.reward-input:focus,
.reward-select:focus {
  outline: none;
  border-color: #00796B;
  box-shadow: 0 0 0 3px rgba(0, 121, 107, 0.12);
}

.reward-select:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
  color: #888;
}

.reward-modal-actions {
  display: flex;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #eee;
  background: #fafafa;
}

.reward-btn {
  flex: 1;
  min-width: 0;
}

@media (max-width: 768px) {
  .users-page {
    padding: 0;
  }

  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
    padding: 1rem 1.25rem;
  }

  .page-header h2 {
    font-size: 1.25rem;
  }

  .header-actions {
    flex-direction: column;
    gap: 0.75rem;
  }

  .search-input {
    width: 100%;
    min-width: 0;
  }
}

@media (max-width: 480px) {
  .reward-modal-overlay {
    padding: 0.75rem;
    align-items: stretch;
  }

  .modal-content-reward {
    max-height: calc(100vh - 1.5rem);
  }

  .reward-modal-header,
  .reward-modal-body {
    padding: 1rem 1.25rem;
  }

  .reward-modal-actions {
    flex-direction: column;
    padding: 1rem 1.25rem;
  }

  .reward-btn {
    width: 100%;
  }
}

/* Reward order modal (legacy) */
.reward-description {
  margin: 0 0 1rem 0;
  padding: 0.75rem;
  background: #f0f7ff;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  color: #333;
}

.detail-section.reward-section {
  margin-bottom: 1rem;
}

.detail-section.reward-section h4 {
  margin: 0 0 0.5rem 0;
  font-size: 1rem;
  font-weight: 600;
  color: #333;
}

.detail-section .detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
}

.detail-section .detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-section .detail-item label {
  font-size: 0.875rem;
  color: #666;
  font-weight: 500;
}

.field-label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #666;
  font-size: 0.875rem;
}

.loading-text,
.hint-text {
  display: block;
  margin-top: 0.5rem;
  font-size: 0.85rem;
  color: #666;
}

.hint-text {
  color: #ff9800;
}

.info-grid {
  margin: 1rem 0 1.5rem;
}

.info-row {
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
  font-size: 0.95rem;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-weight: 600;
  color: #555;
  display: inline-block;
  min-width: 160px;
}

.info-row code {
  background: #f5f5f5;
  padding: 0.15rem 0.4rem;
  border-radius: 0.25rem;
  font-size: 0.9rem;
}

.password-hash {
  word-break: break-all;
  font-size: 0.8rem;
  max-width: 100%;
}

/* Full info modal - sections */
.full-info-modal {
  max-height: 70vh;
  overflow-y: auto;
  overflow-x: hidden;
  min-width: 0;
}

.info-section {
  margin-bottom: 1.5rem;
}

.info-section:last-of-type {
  margin-bottom: 0;
}

.info-section-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 0.75rem 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: #333;
}

.info-section-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 0.5rem;
  flex-shrink: 0;
}

.info-section-icon svg {
  width: 20px;
  height: 20px;
}

.info-section-icon-user {
  background: #e3f2fd;
  color: #1565c0;
}

.info-section-icon-balance {
  background: #e8f5e9;
  color: #2e7d32;
}

.info-section-icon-wallet {
  background: #fff3e0;
  color: #e65100;
}

.info-section-icon-lock {
  background: #f3e5f5;
  color: #6a1b9a;
}

.info-section .info-grid {
  margin: 0;
  padding-left: 0.25rem;
}

.info-row-balance .balance-amount {
  font-size: 1.1rem;
}

.info-row-usdt .usdt-network {
  display: inline-block;
  background: #e8f5e9;
  color: #2e7d32;
  padding: 0.2rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.85rem;
  font-weight: 600;
}

.wallet-address {
  word-break: break-all;
  font-size: 0.85rem;
  max-width: 100%;
  display: inline-block;
}

.info-row-empty {
  color: #999;
  font-style: italic;
  padding: 0.75rem 0;
}

.modal-content-scroll {
  max-height: 85vh;
  overflow-y: auto;
}

.edit-full-info-form {
  margin: 0;
  min-width: 0;
}

.form-grid {
  display: grid;
  grid-template-columns: 140px minmax(0, 1fr);
  gap: 0.6rem 1rem;
  align-items: center;
  margin-bottom: 0.5rem;
  min-width: 0;
}

.form-grid .form-label,
.form-grid .form-readonly {
  grid-column: 1;
  font-size: 0.9rem;
  font-weight: 500;
  color: #555;
}

.form-grid .modal-input,
.form-grid .form-readonly {
  grid-column: 2;
  min-width: 0;
}

.form-readonly {
  background: #f5f5f5;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  display: block;
}

.info-section .form-grid {
  margin-top: 0.5rem;
}
</style>

