'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { SearchIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

// Hộp tìm kiếm trên đầu trang: nút (hoặc ⌘K / Ctrl+K) mở hộp thoại, gõ là có gợi ý từ /api/search.
// Enter mở trang /search đầy đủ. Không có JS: nút là link tới /search (xem phần render).
// Ở /me và /admin (chủ sổ tay): tìm qua /api/me/search, gồm cả mục riêng tư; Enter mở /me/search.
const ownerArea = () => /^\/(me|admin)(\/|$)/.test(window.location.pathname)

type Hit = { href: string; title: string; kind: string }

export function SearchBox() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<Hit[] | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const listId = useId()
  const reqId = useRef(0)
  // Đọc đường dẫn lúc mở hộp thoại (sự kiện của người dùng), không lúc render: không lệch server/client.
  const [mine, setMine] = useState(false)

  // ⌘K / Ctrl+K để mở, ở mọi trang.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setMine(ownerArea())
        setOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Gợi ý: chờ người dùng ngừng gõ 200ms; bỏ kết quả của request cũ về muộn.
  useEffect(() => {
    const term = q.trim()
    if (!term) return
    const id = ++reqId.current
    const t = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`${ownerArea() ? '/api/me/search' : '/api/search'}?q=${encodeURIComponent(term)}`)
        const json = (await res.json()) as { hits: Hit[] }
        if (id === reqId.current) setHits(json.hits.slice(0, 8))
      } catch {
        if (id === reqId.current) setHits([])
      } finally {
        if (id === reqId.current) setLoading(false)
      }
    }, 200)
    return () => clearTimeout(t)
  }, [q])

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="gap-2 text-muted-foreground"
        aria-label="Tìm kiếm (Ctrl+K)"
        onClick={() => {
          setMine(ownerArea())
          setOpen(true)
        }}
      >
        <SearchIcon aria-hidden="true" />
        <span className="hidden xl:inline">Tìm</span>
        <kbd className="hidden rounded border border-border px-1.5 font-sans text-xs xl:inline">Ctrl K</kbd>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle className="sr-only">Tìm kiếm</DialogTitle>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              if (!q.trim()) return
              setOpen(false)
              router.push(`${mine ? '/me/search' : '/search'}?q=${encodeURIComponent(q.trim())}` as Route)
            }}
          >
            <label className="relative block">
              <span className="sr-only">Từ khóa</span>
              <SearchIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                autoFocus
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={mine ? 'Tìm trong sổ tay, cả mục riêng tư...' : 'Tìm papers, khái niệm, dự án...'}
                className="h-11 pl-9 text-base"
                aria-controls={listId}
              />
            </label>
          </form>
          {/* Ô trống thì không hiện kết quả cũ (suy ra lúc render, không cần reset state). */}
          <div id={listId} aria-live="polite" className="max-h-[50vh] overflow-y-auto">
            {!q.trim() || hits === null ? (
              <DialogDescription>Gõ có dấu hay không dấu đều được. Enter để xem mọi kết quả.</DialogDescription>
            ) : hits.length === 0 ? (
              <p className="text-sm text-muted-foreground">{loading ? 'Đang tìm...' : 'Không có kết quả.'}</p>
            ) : (
              <ul className="grid gap-1">
                {hits.map((h) => (
                  <li key={h.href}>
                    <DialogClose asChild>
                      <Link
                        href={h.href as Route}
                        className="grid gap-0.5 rounded-md px-3 py-2 no-underline transition-colors hover:bg-muted focus-visible:bg-muted"
                      >
                        <span className="text-xs text-muted-foreground">{h.kind}</span>
                        <span className="text-foreground">{h.title}</span>
                      </Link>
                    </DialogClose>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
