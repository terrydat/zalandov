# API upload ảnh & Cách xem ảnh khi deploy (Nginx)

## 1. Tất cả API upload ảnh trong project

| API | Method | Mục đích | Field form | Giới hạn |
|-----|--------|----------|------------|----------|
| **`/api/admin/upload`** | POST | Upload ảnh sản phẩm / sự kiện (admin) | `image` | 5MB, JPEG/PNG/GIF/WebP |
| **`/api/user/avatar/upload`** | POST | Upload avatar user (đã đăng nhập) | `avatar` | 5MB, JPEG/PNG/GIF/WebP |

### Gọi API

**Admin upload (product/event):**
```http
POST /api/admin/upload
Content-Type: multipart/form-data
Cookie: access_token=...
Body: form-data field "image" = file
```

**User avatar:**
```http
POST /api/user/avatar/upload
Content-Type: multipart/form-data
Cookie: access_token=...
Body: form-data field "avatar" = file
```

Response trả về URL ảnh, ví dụ: `{ "data": { "url": "/images/xxx.jpg" } }` (dev) hoặc `{ "data": { "url": "/uploads/images/xxx.jpg" } }` (production).

---

## 2. Làm sao để vẫn xem được ảnh khi deploy?

- **Dev:** Ảnh lưu vào `public/images` (và `public/images/avatars`), URL `/images/...` → Nuxt serve sẵn từ `public/`.
- **Production:** Ảnh lưu vào **`.output/server/uploads`** (hoặc thư mục cấu hình bởi `UPLOAD_DIR`) để khi Nginx root = `.output/server`, request `/uploads/images/...` trỏ đúng file.

### Nginx: root document trỏ về `.output/server`

Nếu bạn đặt:

```nginx
root /path/to/your/project/.output/server;
# và proxy pass API về Node server
```

thì thư mục **uploads** phải nằm **bên trong** `.output/server` thì mới xem được ảnh qua URL `/uploads/...`.

- Ứng dụng khi chạy production sẽ **tự tạo** và ghi file vào:
  - `.output/server/uploads/images/` (ảnh sản phẩm/sự kiện)
  - `.output/server/uploads/images/avatars/` (avatar user)
- URL ảnh trả về sẽ dạng: `/uploads/images/xxx.jpg`, `/uploads/images/avatars/xxx.jpg`.
- Nginx với `root .output/server` sẽ map:
  - `/uploads/images/xxx.jpg` → file `.output/server/uploads/images/xxx.jpg` → **xem được**.

Ví dụ cấu hình Nginx (proxy app + static từ cùng root):

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/zalandov/.output/server;

    location / {
        proxy_pass http://127.0.0.1:3000;  # Node Nitro app
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Ảnh upload: serve trực tiếp từ thư mục uploads (nhanh hơn, không qua Node)
    location /uploads/ {
        alias /var/www/zalandov/.output/server/uploads/;
    }
}
```

Như vậy:

- App chạy từ thư mục project (ví dụ `/var/www/zalandov`), `process.cwd()` = `/var/www/zalandov`.
- Code ghi file vào `join(process.cwd(), '.output', 'server', 'uploads', 'images', ...)` = `/var/www/zalandov/.output/server/uploads/images/...`.
- Request `/uploads/images/xxx.jpg` → Nginx alias → đúng file → **xem được ảnh**.

---

## 3. Lưu ảnh lâu dài (tránh mất khi build lại)

Mỗi lần `nuxt build` có thể tạo lại `.output`, dẫn đến **mất ảnh** trong `.output/server/uploads`.

**Cách tốt:** dùng thư mục upload **bên ngoài** `.output` và cấu hình Nginx alias tới đó.

1. **Tạo thư mục cố định** (ví dụ `/var/www/zalandov/uploads`).
2. **Set biến môi trường** khi chạy app:
   ```bash
   export UPLOAD_DIR=/var/www/zalandov/uploads
   node .output/server/index.mjs
   ```
3. **Nginx** alias `/uploads` về đúng thư mục đó:
   ```nginx
   location /uploads/ {
       alias /var/www/zalandov/uploads/;
   }
   ```

Khi đó ảnh luôn nằm ở `/var/www/zalandov/uploads/images/` và `/var/www/zalandov/uploads/images/avatars/`, không phụ thuộc `.output`, build lại cũng không mất.

---

## 4. Tóm tắt

| Môi trường | Thư mục lưu ảnh | URL ảnh |
|------------|-----------------|---------|
| Dev | `public/images` và `public/images/avatars` | `/images/...`, `/images/avatars/...` |
| Production (mặc định) | `.output/server/uploads/images` và `.../images/avatars` | `/uploads/images/...`, `/uploads/images/avatars/...` |
| Production (có `UPLOAD_DIR`) | `UPLOAD_DIR/images` và `UPLOAD_DIR/images/avatars` | `/uploads/images/...`, `/uploads/images/avatars/...` |

Để product (và mọi chỗ dùng ảnh upload) **vẫn xem được** khi dùng Nginx:

- Root document trỏ về `.output/server` **và** bên trong có thư mục `uploads` (app tự tạo khi upload), **hoặc**
- Dùng `UPLOAD_DIR` trỏ ra thư mục ngoài và Nginx `location /uploads/` alias đúng thư mục đó.
