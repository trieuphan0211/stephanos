---
title: "Gopaperless Workflow Portal"
slug: gopaperless-workflow-portal
tags: [work, e-signature, backend]
status: doing
tech: [React, Java, Spring Boot, REST, Token-based Authentication]
startDate: 2024-08-01
---

Cổng quản lý luồng ký tài liệu điện tử.

- **API Gateway và điều phối dịch vụ:** thiết kế tầng định tuyến API (Backend for Frontend) bằng Java và Spring Boot, chuyển an toàn yêu cầu từ client tới các microservice nội bộ (Core Signing, User Management).
- **Tích hợp nhiều cách ký:** USB Token (ký phía client), Remote Signing (ký trên cloud) và ký tự động bằng Internal Server Signing.
- **Ký với tư cách khách:** người ngoài không có tài khoản vẫn xem và ký tài liệu qua link xác thực có thời hạn.
- **Giao diện:** trình xem tài liệu và kéo-thả để đặt vị trí chữ ký, cấu hình luồng ký bằng React.
