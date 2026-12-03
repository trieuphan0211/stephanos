---
title: "Business Intelligence Data Extractor"
slug: business-intelligence-data-extractor
tags: [work, crawler, data-pipeline]
status: done
tech: [Spring Boot, Selenium, 2captcha]
startDate: 2024-10-01
endDate: 2024-12-31
---

Pipeline tự động gom thông tin doanh nghiệp từ các cổng đăng ký và danh bạ công khai.

- Engine thu thập dữ liệu bằng Selenium (tên công ty, mã số thuế, địa chỉ, người đại diện).
- Vượt Cloudflare Turnstile và Google reCAPTCHA bằng xoay proxy, cấu hình trình duyệt headless và dịch vụ giải captcha.
- Chạy đa luồng, bất đồng bộ để rút ngắn thời gian thu thập.
- Làm sạch và chuyển HTML thô thành JSON/CSV, lưu vào cơ sở dữ liệu quan hệ để phân tích.
