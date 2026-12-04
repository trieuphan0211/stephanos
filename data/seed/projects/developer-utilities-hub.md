---
title: "Developer Utilities Hub"
slug: developer-utilities-hub
tags: [side-project, devops, self-hosted]
status: done
tech: [React, Docker, Nginx, Cloudflare, Tailscale, Ubuntu Server]
startDate: 2026-03-01
endDate: 2026-03-31
---

A web toolkit for developers: JSON Formatter, JWT Decoder, Cron Parser, QR Code Generator, plus Hash and UUID utilities.

## Self-hosted infrastructure

- Packaged with Docker for consistent, easy-to-scale deployments.
- Nginx as the reverse proxy; Cloudflare handles the domain, DNS, SSL and DDoS protection.
- Tailscale provides a Zero Trust private network to manage and monitor the server remotely without exposing internal ports to the Internet.
