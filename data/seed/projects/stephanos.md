---
title: Stephanos
tags: [nextjs, postgres, personal-knowledge]
status: doing
tech: [Next.js, TypeScript, PostgreSQL, Drizzle, Supabase, Tailwind CSS, shadcn/ui]
startDate: 2026-12-03
---

Sổ tay cá nhân lưu công việc, học thuật và cuộc sống. "Stephanos" là gốc Hy Lạp của tên Stephen, nghĩa là *vòng nguyệt quế*.

## Làm gì

- Ghi chú đọc paper, khái niệm kiểu Zettelkasten (có backlinks), nhật ký thí nghiệm ML có bảng so sánh và biểu đồ.
- Sửa mọi thứ online qua trang `/admin`, chỉ chủ sổ tay đăng nhập được (GitHub OAuth).
- Nội dung riêng tư được lọc ở server: khách không bao giờ nhận được HTML hay dữ liệu của mục private.

## Kiến trúc

- Next.js App Router với Cache Components; trang công khai được cache theo tag, trang của chủ luôn động.
- PostgreSQL (Neon) qua Drizzle lưu metadata; thân bài Markdown là file `.md` trên Supabase Storage.
- Markdown thuần (không MDX) render bằng unified: KaTeX, Shiki, Mermaid.
