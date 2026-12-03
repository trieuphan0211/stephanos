---
title: "Developer Utilities Hub"
slug: developer-utilities-hub
tags: [side-project, devops, self-hosted]
status: done
tech: [React, Docker, Nginx, Cloudflare, Tailscale, Ubuntu Server]
startDate: 2026-03-01
endDate: 2026-03-31
---

Bộ công cụ web cho lập trình viên: JSON Formatter, JWT Decoder, Cron Parser, QR Code Generator, tiện ích Hash và UUID.

## Hạ tầng tự vận hành

- Đóng gói ứng dụng bằng Docker để triển khai nhất quán và dễ mở rộng.
- Nginx làm reverse proxy; Cloudflare quản lý tên miền, DNS, SSL và chống DDoS.
- Tailscale tạo mạng riêng Zero Trust để quản trị và giám sát server từ xa mà không mở cổng nội bộ ra Internet.
