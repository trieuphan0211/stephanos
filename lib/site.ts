// Địa chỉ gốc của trang (không có "/" cuối), dùng cho RSS, sitemap, robots, metadata.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '')
export const SITE_NAME = 'Stephanos'
export const SITE_DESCRIPTION = 'Stephanos, sổ tay của Phan Ngọc Triệu: công việc, học thuật và cuộc sống.'
