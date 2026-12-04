---
title: Stephanos
slug: stephanos
tags: [nextjs, postgres, personal-knowledge]
status: doing
tech: [Next.js, TypeScript, PostgreSQL, Drizzle, Supabase, Tailwind CSS, shadcn/ui]
startDate: 2026-12-03
---

A personal notebook for work, research and life. "Stephanos" is the Greek root of the name Stephen and means *laurel wreath*.

## What it does

- Paper notes, Zettelkasten-style concepts (with backlinks), and ML experiment logs with comparison tables and charts.
- Everything is editable online through `/admin`; only the owner can sign in (GitHub OAuth).
- Private content is filtered on the server: visitors never receive the HTML or data of a private entry.

## Architecture

- Next.js App Router with Cache Components; public pages are cached by tag, owner pages are always dynamic.
- PostgreSQL (Neon) through Drizzle stores metadata; Markdown bodies are `.md` files in Supabase Storage.
- Plain Markdown (no MDX) rendered with unified: KaTeX, Shiki, Mermaid.
