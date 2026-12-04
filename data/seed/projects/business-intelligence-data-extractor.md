---
title: "Business Intelligence Data Extractor"
slug: business-intelligence-data-extractor
tags: [work, crawler, data-pipeline]
status: done
tech: [Spring Boot, Selenium, 2captcha]
startDate: 2024-10-01
endDate: 2024-12-31
---

An automated pipeline that gathers company information from public business registries and directories.

- A Selenium-based collection engine (company name, tax code, address, legal representative).
- Gets past Cloudflare Turnstile and Google reCAPTCHA with proxy rotation, headless browser configuration and a captcha-solving service.
- Runs multithreaded and asynchronously to shorten collection time.
- Cleans raw HTML into JSON/CSV and stores it in a relational database for analysis.
