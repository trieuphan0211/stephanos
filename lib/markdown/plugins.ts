import type { Element, ElementContent, Root as HastRoot } from 'hast'
import type { Root as MdastRoot, PhrasingContent, Text } from 'mdast'
import { visit, SKIP } from 'unist-util-visit'
import type { VFile } from 'vfile'

/**
 * [[slug]] hoặc [[slug|nhãn]] → link tới concept (/concepts/slug). Kiểu Zettelkasten.
 * Nếu file.data.wikiAllowed (Set slug) được truyền vào, slug KHÔNG có trong đó chỉ hiện chữ,
 * không tạo link → không lộ slug của concept private/nháp ra trang công khai.
 */
export function remarkWikiLinks() {
  const RE = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g
  return (tree: MdastRoot, file: VFile) => {
    const allowed = file.data.wikiAllowed as Set<string> | undefined
    const base = (file.data.linkBase as string | undefined) ?? ''
    visit(tree, 'text', (node: Text, index, parent) => {
      if (!parent || index === undefined || !node.value.includes('[[')) return
      const parts: PhrasingContent[] = []
      let last = 0
      for (const m of node.value.matchAll(RE)) {
        if (m.index > last) parts.push({ type: 'text', value: node.value.slice(last, m.index) })
        const slug = m[1]!
        const label = m[2] ?? slug
        if (allowed && !allowed.has(slug)) {
          parts.push({ type: 'text', value: label })
        } else {
          parts.push({
            type: 'link',
            url: `${base}/concepts/${slug}`,
            data: { hProperties: { className: ['wikilink'] } },
            children: [{ type: 'text', value: label }],
          })
        }
        last = m.index + m[0].length
      }
      if (parts.length === 0) return
      if (last < node.value.length) parts.push({ type: 'text', value: node.value.slice(last) })
      parent.children.splice(index, 1, ...parts)
      return [SKIP, index + parts.length]
    })
  }
}
const SAFE_PROTOCOL = /^(https?:|mailto:|#|\/(?!\/)|\.\.?\/)/i

/** Bỏ href/src có giao thức nguy hiểm (javascript:, data:, vbscript:...). Link ngoài mở an toàn. */
export function rehypeSafeUrls() {
  return (tree: HastRoot) => {
    visit(tree, 'element', (node: Element) => {
      for (const attr of ['href', 'src'] as const) {
        const v = node.properties?.[attr]
        if (typeof v === 'string' && !SAFE_PROTOCOL.test(v.trim())) delete node.properties[attr]
      }
      const href = node.properties?.href
      if (node.tagName === 'a' && typeof href === 'string' && /^https?:/i.test(href)) {
        node.properties.rel = ['noopener', 'noreferrer']
      }
    })
  }
}

/** Bỏ mục danh sách rỗng ("- " chưa điền); danh sách không còn mục nào thì bỏ luôn. */
export function rehypeDropEmptyListItems() {
  const isBlank = (n: ElementContent) => n.type === 'text' && n.value.trim() === ''
  return (tree: HastRoot) => {
    visit(tree, 'element', (node: Element, index, parent) => {
      if ((node.tagName !== 'ul' && node.tagName !== 'ol') || !parent || index === undefined) return
      node.children = node.children.filter((c) => !(c.type === 'element' && c.tagName === 'li' && c.children.every(isBlank)))
      if (node.children.every(isBlank)) {
        parent.children.splice(index, 1)
        return index
      }
    })
  }
}

/** Giữ nguyên khối ```mermaid (không highlight); Client Component sẽ vẽ ở GĐ6. */
export function rehypeMermaidPassthrough() {
  return (tree: HastRoot) => {
    visit(tree, 'element', (node: Element, index, parent) => {
      if (node.tagName !== 'pre' || !parent || index === undefined) return
      const code = node.children[0]
      if (code?.type !== 'element' || code.tagName !== 'code') return
      const cls = code.properties?.className
      if (!Array.isArray(cls) || !cls.includes('language-mermaid')) return
      const text = code.children.map((c) => (c.type === 'text' ? c.value : '')).join('')
      parent.children[index] = {
        type: 'element',
        tagName: 'pre',
        properties: { className: ['mermaid'], dataMermaid: '' },
        children: [{ type: 'text', value: text }],
      }
      return SKIP
    })
  }
}
