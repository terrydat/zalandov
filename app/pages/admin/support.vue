<template>
  <AdminLayout>
    <div class="admin-support">
      <div class="conversations-panel">
        <h2 class="panel-title">Hội thoại</h2>
        <div v-if="loadingConvs" class="loading">Đang tải...</div>
        <div v-else-if="conversations.length === 0" class="empty">Chưa có hội thoại nào.</div>
        <button
          v-for="conv in conversations"
          :key="conv.userId"
          type="button"
          class="conv-item"
          :class="{ active: selectedUserId === conv.userId }"
          @click="selectUser(conv)"
        >
          <div class="conv-avatar">{{ (conv.username || 'U')[0] }}</div>
          <div class="conv-info">
            <span class="conv-name">{{ conv.username || 'Người dùng' }}</span>
            <span class="conv-preview">{{ conv.lastMessage || 'Tin nhắn mới' }}</span>
          </div>
        </button>
      </div>

      <div class="chat-panel">
        <template v-if="selectedUserId">
          <div class="chat-header">
            <span class="chat-user-name">{{ selectedUserName }}</span>
          </div>
          <div ref="chatContainer" class="chat-messages">
            <div v-if="loadingMessages" class="loading">Đang tải tin nhắn...</div>
            <div
              v-for="msg in messages"
              :key="msg._id"
              class="msg-row"
              :class="msg.senderRole === 'admin' ? 'admin' : 'user'"
            >
              <div class="msg-bubble">
                <div v-if="msg.imageUrl" class="msg-img-wrap">
                  <img
                    :src="getImageUrl(msg.imageUrl)"
                    alt="img"
                    class="msg-img msg-img-clickable"
                    @click="viewImage = getImageUrl(msg.imageUrl)"
                  />
                </div>
                <p v-if="msg.content" class="msg-content">{{ msg.content }}</p>
                <span class="msg-time">{{ formatTime(msg.createdAt) }}</span>
                <div class="msg-actions">
                  <button type="button" class="action-btn edit" title="Sửa" @click="openEdit(msg)">Sửa</button>
                  <button type="button" class="action-btn delete" title="Xóa" @click="confirmDelete(msg)">Xóa</button>
                </div>
              </div>
            </div>
          </div>
          <div class="chat-input-area">
            <input
              ref="supportFileInput"
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
              class="hidden"
              @change="onAdminFileSelect"
            />
            <button type="button" class="btn-attach" title="Gửi ảnh" @click="supportFileInput?.click()">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
            </button>
            <input
              v-model="adminInput"
              type="text"
              class="text-in"
              placeholder="Nhập tin nhắn..."
              @keydown.enter.prevent="sendAdminMessage"
            />
            <button type="button" class="btn-send" :disabled="sending || !adminInput.trim()" @click="sendAdminMessage">
              Gửi
            </button>
          </div>
        </template>
        <div v-else class="chat-placeholder">
          Chọn một hội thoại để xem và trả lời.
        </div>
      </div>
    </div>

    <!-- Modal sửa tin nhắn -->
    <div v-if="showEditModal" class="modal-overlay" @click.self="showEditModal = false">
      <div class="modal-box">
        <h3>Sửa tin nhắn</h3>
        <textarea v-model="editContent" rows="3" class="edit-textarea"></textarea>
        <div class="modal-actions">
          <button type="button" class="btn-cancel" @click="showEditModal = false">Hủy</button>
          <button type="button" class="btn-save" @click="submitEdit">Lưu</button>
        </div>
      </div>
    </div>

    <!-- Modal xác nhận xóa -->
    <div v-if="showDeleteModal" class="modal-overlay" @click.self="showDeleteModal = false">
      <div class="modal-box">
        <h3>Xóa tin nhắn?</h3>
        <p class="modal-desc">Tin nhắn sẽ bị xóa và không khôi phục được.</p>
        <div class="modal-actions">
          <button type="button" class="btn-cancel" @click="showDeleteModal = false">Hủy</button>
          <button type="button" class="btn-delete" @click="submitDelete">Xóa</button>
        </div>
      </div>
    </div>

    <!-- Lightbox xem ảnh -->
    <Teleport to="body">
      <div v-if="viewImage" class="image-view-overlay" @click.self="viewImage = ''">
        <button type="button" class="image-view-close" aria-label="Đóng" @click="viewImage = ''">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
        <img :src="viewImage" alt="Xem ảnh" class="image-view-img" @click.stop />
      </div>
    </Teleport>
  </AdminLayout>
</template>

<script setup lang="ts">
const token = useCookie('auth-token')
const conversations = ref<any[]>([])
const loadingConvs = ref(true)
const selectedUserId = ref<string | null>(null)
const selectedUserName = ref('')
const messages = ref<any[]>([])
const loadingMessages = ref(false)
const adminInput = ref('')
const sending = ref(false)
const chatContainer = ref<HTMLElement | null>(null)
const supportFileInput = ref<HTMLInputElement | null>(null)

const showEditModal = ref(false)
const editContent = ref('')
const editingMsg = ref<any>(null)
const showDeleteModal = ref(false)
const deletingMsg = ref<any>(null)
const viewImage = ref('')

function getImageUrl(url: string) {
  if (!url) return ''
  if (url.startsWith('http')) return url
  return url.startsWith('/') ? url : `/${url}`
}

function formatTime(date: string) {
  const d = new Date(date)
  return d.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}

async function fetchConversations() {
  loadingConvs.value = true
  try {
    const res = await $fetch<{ success: boolean; data: any[] }>('/api/admin/support/conversations', {
      headers: { Authorization: `Bearer ${token.value}` }
    })
    if (res.success) conversations.value = res.data || []
  } catch (e) {
    console.error(e)
  } finally {
    loadingConvs.value = false
  }
}

let pollTimer: ReturnType<typeof setInterval> | null = null

function selectUser(conv: any) {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
  selectedUserId.value = conv.userId
  selectedUserName.value = conv.username || 'Người dùng'
  fetchMessages()
  pollTimer = setInterval(() => {
    if (selectedUserId.value) fetchMessages()
  }, 2500)
}

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer)
})

async function fetchMessages() {
  if (!selectedUserId.value) return
  loadingMessages.value = true
  try {
    const res = await $fetch<{ success: boolean; data: any[] }>('/api/admin/support/messages', {
      query: { userId: selectedUserId.value },
      headers: { Authorization: `Bearer ${token.value}` }
    })
    if (res.success) messages.value = res.data || []
    nextTick(() => {
      if (chatContainer.value) chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    })
  } catch (e) {
    console.error(e)
  } finally {
    loadingMessages.value = false
  }
}

async function sendAdminMessage() {
  const text = adminInput.value.trim()
  if (!text || !selectedUserId.value || sending.value) return
  sending.value = true
  try {
    await $fetch('/api/admin/support/messages', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token.value}` },
      body: { userId: selectedUserId.value, content: text }
    })
    adminInput.value = ''
    await fetchMessages()
    await fetchConversations()
  } catch (e: any) {
    alert(e.data?.message || 'Gửi thất bại')
  } finally {
    sending.value = false
  }
}

async function onAdminFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file || !selectedUserId.value) return
  if (file.size > 5 * 1024 * 1024) {
    alert('File tối đa 5MB')
    return
  }
  const formData = new FormData()
  formData.append('image', file)
  try {
    const res = await $fetch<{ success: boolean; data: { imageUrl: string } }>('/api/admin/support/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token.value}` },
      body: formData
    })
    if (res.success && res.data?.imageUrl) {
      await $fetch('/api/admin/support/messages', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token.value}` },
        body: { userId: selectedUserId.value, imageUrl: res.data.imageUrl }
      })
      await fetchMessages()
      await fetchConversations()
    }
  } catch (err: any) {
    alert(err.data?.message || 'Upload thất bại')
  }
  input.value = ''
}

function openEdit(msg: any) {
  editingMsg.value = msg
  editContent.value = msg.content || ''
  showEditModal.value = true
}

async function submitEdit() {
  if (!editingMsg.value?._id) return
  try {
    await $fetch(`/api/admin/support/messages/${editingMsg.value._id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token.value}` },
      body: { content: editContent.value }
    })
    showEditModal.value = false
    editingMsg.value = null
    await fetchMessages()
  } catch (e: any) {
    alert(e.data?.message || 'Sửa thất bại')
  }
}

function confirmDelete(msg: any) {
  deletingMsg.value = msg
  showDeleteModal.value = true
}

async function submitDelete() {
  if (!deletingMsg.value?._id) return
  try {
    await $fetch(`/api/admin/support/messages/${deletingMsg.value._id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token.value}` }
    })
    showDeleteModal.value = false
    deletingMsg.value = null
    await fetchMessages()
  } catch (e: any) {
    alert(e.data?.message || 'Xóa thất bại')
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') viewImage.value = ''
}

onMounted(() => {
  fetchConversations()
  if (process.client) document.addEventListener('keydown', onKeydown)
})
onUnmounted(() => {
  if (process.client) document.removeEventListener('keydown', onKeydown)
})

definePageMeta({
  middleware: 'admin'
})
</script>

<style scoped>
.admin-support {
  display: flex;
  gap: 1rem;
  height: calc(100vh - 180px);
  min-height: 400px;
}

.conversations-panel {
  width: 280px;
  flex-shrink: 0;
  background: white;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.panel-title {
  margin: 0;
  padding: 1rem 1.25rem;
  font-size: 1.1rem;
  font-weight: 600;
  color: #1a1a1a;
  border-bottom: 1px solid #eee;
}

.loading,
.empty {
  padding: 1.5rem;
  color: #666;
  font-size: 0.9rem;
}

.conv-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1.25rem;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s;
  border-bottom: 1px solid #f5f5f5;
}

.conv-item:hover {
  background: #f5f5f5;
}

.conv-item.active {
  background: #e0f2f1;
  border-left: 3px solid #00796B;
}

.conv-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #00796B;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 1rem;
}

.conv-info {
  flex: 1;
  min-width: 0;
}

.conv-name {
  display: block;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 2px;
}

.conv-preview {
  font-size: 0.8rem;
  color: #666;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
}

.chat-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.chat-placeholder {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 0.95rem;
}

.chat-header {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #eee;
  font-weight: 600;
  color: #1a1a1a;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.msg-row {
  display: flex;
}

.msg-row.admin {
  justify-content: flex-end;
}

.msg-row.user {
  justify-content: flex-start;
}

.msg-bubble {
  max-width: 70%;
  padding: 10px 12px;
  border-radius: 12px;
  position: relative;
}

.msg-row.admin .msg-bubble {
  background: #00796B;
  color: white;
  border-bottom-right-radius: 4px;
}

.msg-row.user .msg-bubble {
  background: #f0f0f0;
  color: #1a1a1a;
  border-bottom-left-radius: 4px;
}

.msg-content {
  margin: 0 0 4px 0;
  font-size: 0.9rem;
  line-height: 1.4;
}

.msg-img-wrap {
  margin-bottom: 6px;
  border-radius: 8px;
  overflow: hidden;
}

.msg-img {
  max-width: 200px;
  max-height: 180px;
  display: block;
}

.msg-img-clickable {
  cursor: pointer;
}

/* Lightbox xem ảnh */
.image-view-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.image-view-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 44px;
  height: 44px;
  border: none;
  background: rgba(255, 255, 255, 0.15);
  color: white;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

.image-view-close:hover {
  background: rgba(255, 255, 255, 0.25);
}

.image-view-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
}

.msg-time {
  font-size: 0.7rem;
  opacity: 0.85;
}

.msg-actions {
  margin-top: 6px;
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 4px 8px;
  font-size: 0.75rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.action-btn.delete {
  background: rgba(255, 0, 0, 0.3);
}

.action-btn.delete:hover {
  background: rgba(255, 0, 0, 0.5);
}

.msg-row.user .action-btn {
  background: rgba(0, 0, 0, 0.08);
  color: #1a1a1a;
}

.msg-row.user .action-btn:hover {
  background: rgba(0, 0, 0, 0.12);
}

.msg-row.user .action-btn.delete {
  background: rgba(200, 50, 50, 0.25);
  color: #b71c1c;
}

.msg-row.user .action-btn.delete:hover {
  background: rgba(200, 50, 50, 0.4);
}

.chat-input-area {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 1rem;
  border-top: 1px solid #eee;
}

.hidden {
  display: none;
}

.btn-attach {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid #ddd;
  background: #f9f9f9;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
}

.btn-attach:hover {
  background: #eee;
  color: #00796B;
}

.text-in {
  flex: 1;
  height: 40px;
  padding: 0 14px;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  font-size: 0.9rem;
  outline: none;
}

.text-in:focus {
  border-color: #00796B;
}

.btn-send {
  padding: 0 1.25rem;
  height: 40px;
  border-radius: 20px;
  border: none;
  background: #00796B;
  color: white;
  font-weight: 500;
  cursor: pointer;
}

.btn-send:hover:not(:disabled) {
  background: #005a4f;
}

.btn-send:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 1rem;
}

.modal-box {
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.modal-box h3 {
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
  color: #1a1a1a;
}

.modal-desc {
  margin: 0 0 1rem 0;
  color: #666;
  font-size: 0.9rem;
}

.edit-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  resize: vertical;
  box-sizing: border-box;
  margin-bottom: 1rem;
}

.edit-textarea:focus {
  outline: none;
  border-color: #00796B;
}

.modal-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
}

.btn-cancel {
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  background: white;
  border-radius: 0.5rem;
  cursor: pointer;
  color: #666;
}

.btn-cancel:hover {
  background: #f5f5f5;
}

.btn-save {
  padding: 0.5rem 1rem;
  border: none;
  background: #00796B;
  color: white;
  border-radius: 0.5rem;
  cursor: pointer;
}

.btn-save:hover {
  background: #005a4f;
}

.btn-delete {
  padding: 0.5rem 1rem;
  border: none;
  background: #c62828;
  color: white;
  border-radius: 0.5rem;
  cursor: pointer;
}

.btn-delete:hover {
  background: #b71c1c;
}

@media (max-width: 768px) {
  .admin-support {
    flex-direction: column;
    height: auto;
    min-height: calc(100vh - 180px);
    gap: 0.75rem;
  }

  .conversations-panel {
    width: 100%;
    max-height: 280px;
    min-height: 200px;
  }

  .chat-panel {
    flex: 1;
    min-height: 300px;
  }

  .chat-messages {
    padding: 0.75rem;
  }

  .msg-bubble {
    max-width: 85%;
  }

  .chat-input-area {
    padding: 0.75rem;
  }
}

@media (max-width: 480px) {
  .conversations-panel {
    max-height: 240px;
  }

  .conv-item {
    padding: 0.75rem 1rem;
  }

  .conv-avatar {
    width: 36px;
    height: 36px;
    font-size: 0.9rem;
  }
}
</style>
