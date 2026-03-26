# Hướng dẫn tạo tài khoản Admin

## Cách 1: Sử dụng Script (Khuyến nghị - Nhanh nhất)

### Bước 1: Cài đặt dependencies (nếu chưa có)
```bash
npm install
```

### Bước 2: Đảm bảo có biến môi trường MONGODB_URI
- **Dev / build:** Tạo file `.env` trong thư mục gốc với nội dung:
```
MONGODB_URI=mongodb://localhost:27017/zalandov
# Hoặc MongoDB Atlas connection string
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/zalandov
```
- **Production (sau khi build):** Khi chạy server (ví dụ `node .output/server/index.mjs`), file `.env` **không** được đọc. Bạn phải set biến môi trường lúc chạy:
  - **NUXT_MONGODB_URI** (ưu tiên) hoặc **MONGODB_URI**
  - Ví dụ: `export NUXT_MONGODB_URI=mongodb://localhost:27017/zalandov` rồi chạy server, hoặc cấu hình trong PM2/systemd/docker/env.

### Bước 3: Chạy script
```bash
# Với giá trị mặc định (Họ tên: Admin / admin123456)
npm run create-admin

# Với họ tên và password tùy chỉnh (lưu ý: dùng -- để truyền arguments)
npm run create-admin -- --username "Nguyễn Văn A" --password MySecurePassword

# Hoặc sử dụng short flags
npm run create-admin -- -u Admin -p MySecurePassword

# Xem trợ giúp
npm run create-admin -- --help
```

**Quan trọng:** Khi truyền arguments, phải dùng `--` trước các arguments để npm truyền chúng cho script.

**Lưu ý:** 
- Nếu họ tên đã tồn tại, script sẽ nâng cấp tài khoản đó thành admin
- Script sẽ tự động tạo mã giới thiệu cho admin

## Cách 2: Sử dụng API Endpoint

### Bước 1: Khởi động server
```bash
npm run dev
```

### Bước 2: Tạo tài khoản admin bằng API

Sử dụng curl hoặc Postman để gọi API:

```bash
curl -X POST http://localhost:3000/api/admin/init \
  -H "Content-Type: application/json" \
  -d '{
    "username": "Admin",
    "password": "admin123456"
  }'
```

Hoặc sử dụng trình duyệt và truy cập:
```
POST http://localhost:3000/api/admin/init
Body (JSON):
{
  "username": "Admin",
  "password": "admin123456"
}
```

**Lưu ý:** 
- Nếu không cung cấp username và password, hệ thống sẽ sử dụng giá trị mặc định:
  - Họ tên: `Admin`
  - Password: `admin123456`
- Hệ thống cho phép tạo nhiều tài khoản admin
- Nếu họ tên đã tồn tại, hệ thống sẽ nâng cấp tài khoản đó thành admin

## Cách 2: Đăng ký và nâng cấp thành Admin

1. Đăng ký tài khoản bình thường qua trang `/register`
2. Đăng nhập với tài khoản admin khác
3. Vào trang `/admin/users`
4. Click nút "Thêm Admin" cho tài khoản cần nâng cấp

## Thông tin đăng nhập mặc định

Sau khi tạo admin bằng API với giá trị mặc định:
- **Họ tên:** `Admin`
- **Password:** `admin123456`

⚠️ **QUAN TRỌNG:** Vui lòng đổi mật khẩu sau khi đăng nhập lần đầu!

## Quản lý Admin

Sau khi đăng nhập với tài khoản admin, bạn có thể:
- Xem dashboard tại `/admin`
- Quản lý người dùng tại `/admin/users`
- Thêm/gỡ quyền admin cho người dùng khác
- Xóa người dùng

## Bảo mật

- Tất cả các endpoint admin đều được bảo vệ bởi middleware `requireAdmin`
- Token JWT được lưu trong cookie và localStorage
- Token hết hạn sau 7 ngày

