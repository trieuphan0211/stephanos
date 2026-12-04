# templates/

File mẫu trống cho từng collection. Nút "Tạo mới" trong `/admin` (GĐ3) dùng các file này.

- `{{today}}` → ngày hôm nay (`YYYY-MM-DD`), `{{year}}` → năm hiện tại.
- Frontmatter: trường chung (`title`, `slug`, `tags`, `private`, `draft`) và các trường riêng của collection
  (xem `lib/schemas/collections.ts`).
- ⚠️ Không thêm trường cho mật khẩu, CCCD/hộ chiếu, số tài khoản hay địa chỉ (email, số điện thoại chỉ đặt trong hồ sơ).
