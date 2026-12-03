---
title: "Website VanLang Dormitories"
slug: website-vanlang-dormitories
tags: [university, nextjs, sso]
status: done
tech: [Next.js, NextAuth, Prisma, Vercel, Microsoft Entra ID]
startDate: 2024-03-01
endDate: 2024-08-31
---

Hệ thống quản lý ký túc xá Đại học Văn Lang.

- Đăng nhập một lần (SSO) bằng Microsoft Entra ID (Azure AD) qua NextAuth cho hàng nghìn sinh viên dùng email trường.
- Dashboard quản trị bằng Next.js App Router, render phía server, để phân phòng và quản lý hồ sơ sinh viên.
- Phân quyền theo vai trò (RBAC) giữa Ban quản lý và sinh viên.
- Form đăng ký tự động với validation chặt, giảm lỗi nhập liệu thủ công.
