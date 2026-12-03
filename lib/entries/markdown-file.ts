import { parse, stringify } from 'yaml'

// File .md của entry = frontmatter YAML + thân bài Markdown.
// File tự chứa đủ thông tin → sửa trực tiếp trong storage rồi "Đồng bộ" là cập nhật được DB.

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/

export function parseMarkdownFile(text: string): { frontmatter: Record<string, unknown>; body: string } {
  const m = FRONTMATTER.exec(text.replace(/^﻿/, ''))
  if (!m) return { frontmatter: {}, body: text }
  const fm = parse(m[1] ?? '') as unknown
  if (fm !== null && (typeof fm !== 'object' || Array.isArray(fm))) throw new Error('Frontmatter phải là một object YAML')
  return { frontmatter: (fm ?? {}) as Record<string, unknown>, body: (m[2] ?? '').replace(/^\r?\n/, '') }
}

export function stringifyMarkdownFile(frontmatter: Record<string, unknown>, body: string): string {
  // Bỏ các khóa undefined để YAML gọn.
  const clean = Object.fromEntries(Object.entries(frontmatter).filter(([, v]) => v !== undefined))
  return `---\n${stringify(clean, { lineWidth: 0 }).trimEnd()}\n---\n\n${body.trimEnd()}\n`
}
