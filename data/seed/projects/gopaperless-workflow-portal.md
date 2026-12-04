---
title: "Gopaperless Workflow Portal"
slug: gopaperless-workflow-portal
tags: [work, e-signature, backend]
status: doing
tech: [React, Java, Spring Boot, REST, Token-based Authentication]
startDate: 2024-08-01
---

A portal for managing electronic document signing workflows.

- **API gateway and service orchestration:** designed the API routing layer (Backend for Frontend) in Java and Spring Boot, securely forwarding client requests to internal microservices (Core Signing, User Management).
- **Multiple signing methods:** USB Token (client-side signing), Remote Signing (cloud signing) and automatic Internal Server Signing.
- **Guest signing:** outside parties without an account can view and sign documents through expiring authenticated links.
- **UI:** a document viewer with drag-and-drop signature placement and signing workflow configuration in React.
