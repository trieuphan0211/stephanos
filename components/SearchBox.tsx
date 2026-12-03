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

type Hit = { href: string; title: string; kind: string }

export function SearchBox() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<Hit[] | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const listId = useId()
  const reqId = useRef(0)

  // ⌘K / Ctrl+K để mở, ở mọi trang.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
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
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`)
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
      <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" aria-label="Tìm kiếm (Ctrl+K)" onClick={() => setOpen(true)}>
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
              router.push(`/search?q=${encodeURIComponent(q.trim())}` as Route)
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
                placeholder="Tìm papers, khái niệm, dự án..."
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
