/**
 * Chuẩn hóa DATABASE_URL cho postgres.js:
 * - bỏ khoảng trắng/CR thừa (file .env tạo trên Windows)
 * - bỏ `channel_binding` (Neon thêm vào chuỗi kết nối mặc định, postgres.js không hỗ trợ;
 *   kết nối vẫn được bảo vệ bằng sslmode=require)
 */
export function databaseUrl(raw = process.env.DATABASE_URL): string {
  const value = raw?.trim().replace(/^['"]|['"]$/g, '')
  if (!value) throw new Error('Thiếu DATABASE_URL (xem .env.example)')
  const url = new URL(value)
  url.searchParams.delete('channel_binding')
  return url.toString()
}
