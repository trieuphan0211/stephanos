'use client'

import { useTheme } from 'next-themes'
import { useEffect, useRef } from 'react'
import { copyText } from '@/components/CopyButton'
import { cssTokenReader } from '@/lib/css-color'

// Tăng cường thân bài sau khi HTML (render sẵn ở server) đã có trên trang:
//   - nút "Sao chép" cho mỗi khối code (chỉ thêm khi có JS, nên không có nút chết khi tắt script)
//   - vẽ khối ```mermaid thành SVG. Không có JS thì vẫn đọc được mã nguồn của sơ đồ.
// Component này đặt ngay sau <div class="prose"> và tìm nó qua previousElementSibling.

let mermaidSeq = 0

export function ProseEnhancer() {
  const marker = useRef<HTMLSpanElement>(null)
  const { resolvedTheme } = useTheme()

  // Nút sao chép cho code.
  useEffect(() => {
    const prose = marker.current?.previousElementSibling
    if (!prose) return
    const added: HTMLButtonElement[] = []
    for (const pre of prose.querySelectorAll<HTMLPreElement>('pre:not(.mermaid)')) {
      const code = pre.querySelector('code')
      if (!code) continue
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'code-copy'
      btn.textContent = 'Sao chép'
      btn.addEventListener('click', async () => {
        btn.textContent = (await copyText(code.innerText)) ? 'Đã chép' : 'Không chép được'
        setTimeout(() => (btn.textContent = 'Sao chép'), 2000)
      })
      // Bọc pre để nút không cuộn theo code khi dòng dài.
      const wrap = document.createElement('div')
      wrap.className = 'code-block'
      pre.replaceWith(wrap)
      wrap.append(pre, btn)
      added.push(btn)
    }
    return () => {
      for (const btn of added) {
        const wrap = btn.parentElement
        const pre = wrap?.querySelector('pre')
        if (wrap && pre) wrap.replaceWith(pre)
      }
    }
  }, [])

  // Sơ đồ Mermaid; vẽ lại khi đổi sáng/tối.
  useEffect(() => {
    const prose = marker.current?.previousElementSibling
    const blocks = prose ? [...prose.querySelectorAll<HTMLPreElement>('pre.mermaid')] : []
    if (blocks.length === 0) return
    let cancelled = false
    ;(async () => {
      const { default: mermaid } = await import('mermaid')
      // Theme "base" + màu từ token, để sơ đồ cùng giao diện với trang ở cả sáng và tối.
      const v = cssTokenReader()
      const font = getComputedStyle(document.body).fontFamily
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict', // không cho HTML/script trong nhãn
        theme: 'base',
        look: 'classic', // look "neo" mặc định có gradient và bóng đổ, lệch với giao diện phẳng
        fontFamily: font,
        themeVariables: {
          darkMode: resolvedTheme !== 'light',
          fontFamily: font,
          fontSize: '15px',
          background: v('--card'),
          primaryColor: v('--secondary'),
          primaryTextColor: v('--foreground'),
          primaryBorderColor: v('--brand'),
          secondaryColor: v('--accent'),
          tertiaryColor: v('--muted'),
          lineColor: v('--muted-foreground'),
          textColor: v('--foreground'),
          edgeLabelBackground: v('--card'),
        },
      })
      for (const pre of blocks) {
        const source = (pre.dataset.source ??= pre.textContent ?? '')
        try {
          const { svg } = await mermaid.render(`mermaid-${++mermaidSeq}`, source)
          if (cancelled) return
          pre.innerHTML = svg
          pre.dataset.rendered = ''
          pre.setAttribute('role', 'img')
          pre.setAttribute('aria-label', 'Sơ đồ')
        } catch {
          // Cú pháp sai: giữ nguyên mã nguồn để vẫn đọc được.
          pre.textContent = source
          delete pre.dataset.rendered
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [resolvedTheme])

  return <span ref={marker} hidden />
}
