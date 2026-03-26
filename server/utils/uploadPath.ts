import { join } from 'path'

/**
 * Cấu hình thư mục upload: luôn lưu vào public/images (dev và production).
 * URL ảnh luôn là /images/... (Nuxt phục vụ thư mục public).
 *
 * Set env UPLOAD_DIR (đường dẫn tuyệt đối đến thư mục gốc, ví dụ /var/www/public)
 * nếu muốn lưu ra thư mục khác thay vì public.
 */
export function getUploadConfig(): { baseDir: string; urlPrefix: string } {
  const cwd = process.cwd()

  if (process.env.UPLOAD_DIR) {
    return {
      baseDir: process.env.UPLOAD_DIR,
      urlPrefix: ''
    }
  }

  return {
    baseDir: join(cwd, 'public'),
    urlPrefix: ''
  }
}
