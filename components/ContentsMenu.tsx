'use client'

import { usePathname } from 'next/navigation'
import { Suspense, useCallback, useEffect, useRef } from 'react'

// Nút "Mục lục" mở bảng ba khu vực ngay dưới đầu trang. Dùng <details> nên vẫn mở được khi
// tắt JavaScript; JS chỉ thêm: tự đóng khi chuyển trang, khi bấm Escape hoặc bấm ra ngoài.
export function ContentsMenu({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null)
  const close = useCallback(() => {
    if (ref.current) ref.current.open = false
  }, [])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && el.open) {
        el.open = false
        el.querySelector('summary')?.focus()
      }
    }
    const onClick = (e: MouseEvent) => {
      if (el.open && !el.contains(e.target as Node)) el.open = false
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
    }
  }, [])

  return (
    <details ref={ref} className="group static">
      {/* usePathname() phải nằm trong Suspense (Cache Components). */}
      <Suspense fallback={null}>
        <CloseOnNavigate onNavigate={close} />
      </Suspense>
      <summary
        className="face-label inline-flex min-h-11 cursor-pointer list-none items-center border border-ink px-md whitespace-nowrap text-ink select-none transition-colors duration-(--dur-short) ease-out hover:bg-paper-2 active:bg-paper-3 group-open:bg-ink group-open:text-paper [&::-webkit-details-marker]:hidden"
      >
        Mục lục
      </summary>
      <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-72px)] overflow-y-auto border-b border-rule-2 bg-paper pt-xl pb-2xl lg:max-h-none lg:overflow-visible">
        <div className="container-page">{children}</div>
      </div>
    </details>
  )
}

/** Đóng menu mỗi khi đường dẫn đổi (chuyển trang phía client). */
function CloseOnNavigate({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname()
  useEffect(() => {
    onNavigate()
  }, [pathname, onNavigate])
  return null
}
