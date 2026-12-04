'use client'

import dynamic from 'next/dynamic'
import { PauseIcon, PlayIcon } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'
import type { GraphNodeInput } from '@/components/graph/build'

export type { GraphNodeInput } from '@/components/graph/build'

// Đồ thị tri thức 3D ở trang chủ: mỗi entry công khai là một điểm trên mặt cầu, mỗi tag là một điểm
// bên trong, nối entry với tag của nó. Phần vỏ này (nút, chú thích) render ở server; cảnh 3D
// (react-three-fiber + three.js) chỉ tải ở client, trong một bundle riêng.
// - Tự xoay chậm; dừng khi ra khỏi màn hình, khi bấm "Dừng xoay" và khi hệ điều hành bật giảm chuyển động.
// - Kéo để xoay (chuột), trỏ vào một điểm để xem tiêu đề, bấm để mở bài.
// Dữ liệu chỉ là entry CÔNG KHAI (publicGraph ở server).

const GraphScene = dynamic(() => import('@/components/graph/GraphScene'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center">
      <span className="size-24 animate-pulse rounded-full bg-brand-soft" />
    </div>
  ),
})

const REDUCED = '(prefers-reduced-motion: reduce)'
function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia(REDUCED)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const getReducedMotion = () => window.matchMedia(REDUCED).matches

export function KnowledgeGraph({ entries }: { entries: GraphNodeInput[] }) {
  // null = theo hệ điều hành (giảm chuyển động thì dừng); true/false = người dùng đã bấm nút.
  const [choice, setChoice] = useState<boolean | null>(null)
  const reduced = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false)
  const paused = choice ?? reduced
  const [hover, setHover] = useState<GraphNodeInput | null>(null)
  const tagCount = new Set(entries.flatMap((e) => e.tags)).size

  return (
    <figure className="grid min-w-0">
      <div className="relative aspect-square w-full min-w-0 select-none sm:aspect-[5/4]">
        <GraphScene entries={entries} paused={paused} onHover={setHover} />
        {/* Tiêu đề điểm đang trỏ cho trình đọc màn hình (trên khung đã có nhãn cạnh điểm). */}
        <p aria-live="polite" className="sr-only">
          {hover ? `${hover.kind}: ${hover.title}` : ''}
        </p>
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border px-4 py-3 text-xs text-muted-foreground">
        <span className="tabular-nums">
          {entries.length} public entries, {tagCount} tags. Drag to rotate, click a point to read it.
        </span>
        <Button type="button" variant="outline" size="sm" onClick={() => setChoice(!paused)} aria-pressed={paused} className="h-8">
          {paused ? <PlayIcon aria-hidden="true" /> : <PauseIcon aria-hidden="true" />}
          {paused ? 'Resume rotation' : 'Pause rotation'}
        </Button>
      </figcaption>
    </figure>
  )
}
