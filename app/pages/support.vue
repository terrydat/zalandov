<template>
  <UserLayout>
    <div class="support-page">
      <div class="support-header">
        <h1 class="support-title">Chăm sóc khách hàng</h1>
        <p class="support-desc">Chat với đội ngũ hỗ trợ, phản hồi trong thời gian sớm nhất.</p>
      </div>

      <div ref="messagesContainer" class="messages-container">
        <div v-if="loading && messages.length === 0" class="loading-state">
          Đang tải tin nhắn...
        </div>
        <div v-else-if="messages.length === 0" class="empty-state">
          Chưa có tin nhắn. Hãy gửi lời chào để bắt đầu!
        </div>
        <div
          v-for="msg in messages"
          :key="msg._id"
          class="message-row"
          :class="msg.senderRole === 'user' ? 'mine' : 'theirs'"
        >
          <div class="message-bubble">
            <div v-if="msg.imageUrl" class="msg-image-wrap">
              <img
                :src="getImageUrl(msg.imageUrl)"
                alt="image"
                class="msg-image msg-image-clickable"
                @load="scrollToBottom"
                @click="viewImage = getImageUrl(msg.imageUrl)"
              />
            </div>
            <p v-if="msg.content" class="msg-text">{{ msg.content }}</p>
            <span class="msg-time">{{ formatTime(msg.createdAt) }}</span>
          </div>
        </div>
      </div>

      <div class="input-area">
        <input
          ref="fileInput"
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
          class="hidden-input"
          @change="onFileSelect"
        />
        <button type="button" class="btn-attach" title="Gửi ảnh" @click="triggerFileInput">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
        </button>
        <input
          v-model="inputText"
          type="text"
          class="text-input"
          placeholder="Nhập tin nhắn..."
          @keydown.enter.prevent="sendMessage"
        />
        <button type="button" class="btn-send" :disabled="sending || (!inputText.trim() && !pendingImage)" @click="sendMessage">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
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
  </UserLayout>
</template>

<script setup lang="ts">
const token = useCookie('auth-token')
const messages = ref<any[]>([])
const loading = ref(true)
const sending = ref(false)
const inputText = ref('')
const pendingImage = ref<string | null>(null)
const messagesContainer = ref<HTMLElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const viewImage = ref('')

function getImageUrl(url: string) {
  if (!url) return ''
  if (url.startsWith('http')) return url
  return url.startsWith('/') ? url : `/${url}`
}

function formatTime(date: string) {
  const d = new Date(date)
  const now = new Date()
  const isToday = d.toDateString() === now.toDateString()
  if (isToday) return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

async function fetchMessages() {
  if (!token.value) return
  try {
    const res = await $fetch<{ success: boolean; data: any[] }>('/api/support/messages', {
      headers: { Authorization: `Bearer ${token.value}` }
    })
    if (res.success) {
      messages.value = res.data || []
      scrollToBottom()
    }
  } catch (e) {
    console.error('Fetch messages error:', e)
  } finally {
    loading.value = false
  }
}

async function sendMessage() {
  const text = inputText.value.trim()
  const image = pendingImage.value
  if (!text && !image) return
  if (sending.value) return

  sending.value = true
  try {
    await $fetch('/api/support/messages', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token.value}` },
      body: { content: text || undefined, imageUrl: image || undefined }
    })
    inputText.value = ''
    pendingImage.value = null
    await fetchMessages()
  } catch (e: any) {
    console.error('Send error:', e)
    alert(e.data?.message || 'Gửi tin nhắn thất bại')
  } finally {
    sending.value = false
  }
}

function triggerFileInput() {
  fileInput.value?.click()
}

async function onFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) {
    alert('File tối đa 5MB')
    return
  }
  const formData = new FormData()
  formData.append('image', file)
  try {
    const res = await $fetch<{ success: boolean; data: { imageUrl: string } }>('/api/support/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token.value}` },
      body: formData
    })
    if (res.success && res.data?.imageUrl) {
      pendingImage.value = res.data.imageUrl
      sendMessage()
    }
  } catch (err: any) {
    alert(err.data?.message || 'Upload ảnh thất bại')
  }
  input.value = ''
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') viewImage.value = ''
}

onMounted(() => {
  fetchMessages()
  const interval = setInterval(fetchMessages, 2500)
  onUnmounted(() => clearInterval(interval))
  if (process.client) document.addEventListener('keydown', onKeydown)
})
onUnmounted(() => {
  if (process.client) document.removeEventListener('keydown', onKeydown)
})

definePageMeta({
  middleware: 'auth'
})
</script>

<style scoped>
.support-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 120px);
  min-height: 320px;
  padding: 12px 16px;
  max-width: 500px;
  margin: 0 auto;
}

.support-header {
  margin-bottom: 12px;
}

.support-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: white;
  margin: 0 0 4px 0;
}

.support-desc {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
  /* Thanh cuộn mỏng, màu theme */
  scrollbar-width: thin;
  scrollbar-color: rgba(0, 121, 107, 0.7) rgba(255, 255, 255, 0.08);
}

.messages-container::-webkit-scrollbar {
  width: 6px;
}

.messages-container::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 3px;
}

.messages-container::-webkit-scrollbar-thumb {
  background: rgba(0, 121, 107, 0.7);
  border-radius: 3px;
}

.messages-container::-webkit-scrollbar-thumb:hover {
  background: #00796B;
}

.loading-state,
.empty-state {
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  padding: 24px;
  font-size: 0.9rem;
}

.message-row {
  display: flex;
  margin-bottom: 10px;
}

.message-row.mine {
  justify-content: flex-end;
}

.message-row.theirs {
  justify-content: flex-start;
}

.message-bubble {
  max-width: 80%;
  padding: 10px 12px;
  border-radius: 14px;
  word-break: break-word;
}

.message-row.mine .message-bubble {
  background: #00796B;
  color: white;
  border-bottom-right-radius: 4px;
}

.message-row.theirs .message-bubble {
  background: rgba(255, 255, 255, 0.15);
  color: white;
  border-bottom-left-radius: 4px;
}

.msg-text {
  margin: 0 0 4px 0;
  font-size: 0.95rem;
  line-height: 1.4;
}

.msg-image-wrap {
  margin-bottom: 6px;
  border-radius: 8px;
  overflow: hidden;
}

.msg-image {
  max-width: 220px;
  max-height: 200px;
  display: block;
}

.msg-image-clickable {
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

.input-area {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
}

.hidden-input {
  display: none;
}

.btn-attach,
.btn-send {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.15);
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.btn-attach:hover,
.btn-send:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.25);
}

.btn-send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.text-input {
  flex: 1;
  height: 44px;
  padding: 0 14px;
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
  color: white;
  font-size: 0.95rem;
  outline: none;
}

.text-input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.text-input:focus {
  border-color: #00796B;
}
</style>
