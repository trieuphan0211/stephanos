'use client'

import dynamic from 'next/dynamic'
import { ArrowLeftIcon, ArrowRightIcon, ExpandIcon, PauseIcon, PlayIcon, XIcon } from 'lucide-react'
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import type { SceneRequest } from './PhotoScene'

// Thư viện ảnh /photos, cả trang là cảnh 3D (không khung).
// Bố cục: màn rộng thì cột chữ bên trái (tiêu đề trang ở trên, ảnh đang chính diện ở dưới), vòng ảnh chiếm phần bên phải,
// mép trái của vòng mờ dần (mask) nên ảnh không bao giờ trôi ra sau chữ;
// màn hẹp thì xếp dọc: tiêu đề, vòng ảnh, ảnh đang chính diện.
// Ảnh "đang chính diện" là trung tâm của trang: chữ bên trái luôn kể về đúng ảnh đó.
// Dải ảnh nhỏ và nút trước/sau cho bàn phím, trình đọc màn hình và máy không có WebGL.
// URL /photos#<slug> mở thẳng ảnh đó (proxy.ts chuyển /photos/<slug> về đây).

export type GalleryPhoto = {
  slug: string
  title: string
  caption: string
  date?: string
  place?: string
  /** Bản nhỏ (~640px) làm texture và ảnh trong dải. */
  thumb: string
  /** Bản lớn cho khung xem ảnh. */
  full: string
}

const PhotoScene = dynamic(() => import('@/components/photos/PhotoScene'), { ssr: false })

function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', cb)
      return () => mq.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const dateLabel = (d?: string) => (d ? DATE.format(new Date(`${d}T00:00:00Z`)) : null)
const pad = (n: number) => String(n).padStart(2, '0')

/** Ngày và nơi chụp: hai mẩu tách bằng khoảng trống, không nối bằng dấu chấm giữa. */
function Meta({ photo, className }: { photo: GalleryPhoto; className?: string }) {
  const date = dateLabel(photo.date)
  if (!date && !photo.place) return null
  return (
    <p className={cn('flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground', className)}>
      {date && <time dateTime={photo.date}>{date}</time>}
      {photo.place && <span>{photo.place}</span>}
    </p>
  )
}

export function PhotoGallery({ photos, header }: { photos: GalleryPhoto[]; header: React.ReactNode }) {
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const [paused, setPaused] = useState(false)
  const [current, setCurrent] = useState(0)
  const [open, setOpen] = useState<number | null>(null)
  const [request, setRequest] = useState<SceneRequest>({ index: 0, seq: 0 })
  const n = photos.length

  const go = useCallback(
    (i: number) => {
      const k = ((i % n) + n) % n
      setCurrent(k)
      setRequest((r) => ({ index: k, seq: r.seq + 1 }))
    },
    [n],
  )

  const show = useCallback(
    (i: number | null) => {
      setOpen(i)
      const hash = i === null ? '' : `#${photos[i]!.slug}`
      if (window.location.hash !== hash) history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`)
    },
    [photos],
  )

  // Mở ảnh theo #slug khi vào trang (chỉ đọc được sau khi hydrate).
  useEffect(() => {
    const slug = decodeURIComponent(window.location.hash.slice(1))
    const i = photos.findIndex((p) => p.slug === slug)
    if (i >= 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- server không biết #hash
      go(i)
      setOpen(i)
    }
  }, [photos, go])

  const photo = photos[current]!
  const viewing = open === null ? null : photos[open]!
  const stepOpen = (d: number) => {
    if (open === null) return
    const i = (open + d + n) % n
    go(i)
    show(i)
  }

  return (
    <div className="relative isolate lg:h-[calc(100svh-4rem-1px)] lg:min-h-[40rem]">
      <div className="container-page relative z-20 pt-8 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0 lg:pt-10 [&_a]:pointer-events-auto">
        {header}
      </div>

      <div
        role="group"
        aria-roledescription="carousel"
        aria-label="Photo ring"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(current + 1)
          else if (e.key === 'ArrowLeft') go(current - 1)
          else if (e.key === 'Enter') show(current)
          else return
          e.preventDefault()
        }}
        className="relative h-[min(42svh,24rem)] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset lg:absolute lg:inset-y-0 lg:right-0 lg:left-[38%] lg:h-auto lg:mask-l-from-75% lg:mask-l-to-100%"
      >
        <PhotoScene
          photos={photos}
          request={request}
          drift={!paused}
          reduced={reduced}
          onCurrent={setCurrent}
          onOpen={(i) => show(i)}
        />
      </div>

      <section
        aria-label="Current photo"
        className="container-page relative z-20 pb-10 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:pb-12"
      >
        <div className="grid max-w-[26rem] gap-5 lg:pointer-events-auto">
          <div aria-live="polite" className="grid gap-3">
            <p className="text-sm text-muted-foreground tabular-nums">
              <span className="text-foreground">{pad(current + 1)}</span> of {pad(n)}
            </p>
            <div key={photo.slug} className="grid gap-2 duration-300 animate-in fade-in-0 motion-reduce:animate-none">
              <h2 className="text-2xl font-medium tracking-tight text-balance">{photo.title}</h2>
              <Meta photo={photo} />
              {photo.caption && <p className="line-clamp-3 font-prose text-lg text-foreground-2">{photo.caption}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" onClick={() => show(current)} className="h-10 px-4">
              <ExpandIcon aria-hidden="true" />
              View photo
            </Button>
            <Button type="button" variant="outline" size="icon" onClick={() => go(current - 1)} aria-label="Previous photo" className="size-10">
              <ArrowLeftIcon aria-hidden="true" />
            </Button>
            <Button type="button" variant="outline" size="icon" onClick={() => go(current + 1)} aria-label="Next photo" className="size-10">
              <ArrowRightIcon aria-hidden="true" />
            </Button>
            {!reduced && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setPaused(!paused)} aria-pressed={paused} className="h-10 text-muted-foreground">
                {paused ? <PlayIcon aria-hidden="true" /> : <PauseIcon aria-hidden="true" />}
                {paused ? 'Resume drift' : 'Pause drift'}
              </Button>
            )}
          </div>

          <ul aria-label="All photos" className="flex gap-1.5 overflow-x-auto pb-1">
            {photos.map((p, i) => (
              <li key={p.slug} id={p.slug} className="shrink-0">
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show photo ${i + 1}: ${p.title}`}
                  aria-current={i === current || undefined}
                  className="block size-11 overflow-hidden rounded-md opacity-45 outline-none transition-opacity duration-200 hover:opacity-80 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring active:opacity-100 aria-[current]:opacity-100 aria-[current]:ring-2 aria-[current]:ring-brand"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- URL đã là bản thu nhỏ (/_next/image) hoặc ảnh ngoài */}
                  <img src={p.thumb} alt="" loading={i < 6 ? 'eager' : 'lazy'} decoding="async" className="size-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Khung xem ảnh: phủ cả màn hình, ảnh lớn bên trái, chữ bên phải (màn hẹp: chữ dưới ảnh). */}
      <Dialog open={viewing !== null} onOpenChange={(o) => !o && show(null)}>
        {viewing && (
          <DialogContent
            className="inset-0 top-0 left-0 grid h-dvh w-screen max-w-none translate-x-0 grid-rows-[minmax(0,1fr)_auto] gap-0 rounded-none bg-background p-0 ring-0 data-open:zoom-in-100 data-closed:zoom-out-100 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-1"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') stepOpen(1)
              else if (e.key === 'ArrowLeft') stepOpen(-1)
            }}
          >
            <div className="grid min-h-0 place-items-center p-4 sm:p-8">
              {/* eslint-disable-next-line @next/next/no-img-element -- kích thước ảnh không biết trước */}
              <img
                key={viewing.slug}
                src={viewing.full}
                alt={viewing.title}
                fetchPriority="high"
                className="max-h-full w-auto max-w-full rounded-lg object-contain duration-[420ms] ease-out animate-in fade-in-0 zoom-in-98 motion-reduce:animate-none"
              />
            </div>
            <div className="grid content-end gap-6 border-t border-border p-6 sm:p-8 lg:content-center lg:border-t-0 lg:border-l">
              <div key={viewing.slug} className="grid gap-3 duration-300 animate-in fade-in-0 motion-reduce:animate-none">
                <p className="text-sm text-muted-foreground tabular-nums">
                  <span className="text-foreground">{pad(open! + 1)}</span> of {pad(n)}
                </p>
                <DialogTitle className="text-3xl font-medium tracking-tight text-balance">{viewing.title}</DialogTitle>
                <Meta photo={viewing} />
                <DialogDescription className={cn('font-prose text-lg whitespace-pre-line text-foreground-2', !viewing.caption && 'sr-only')}>
                  {viewing.caption || `Photo ${open! + 1} of ${n}`}
                </DialogDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="icon" onClick={() => stepOpen(-1)} aria-label="Previous photo" className="size-10">
                  <ArrowLeftIcon aria-hidden="true" />
                </Button>
                <Button type="button" variant="outline" size="icon" onClick={() => stepOpen(1)} aria-label="Next photo" className="size-10">
                  <ArrowRightIcon aria-hidden="true" />
                </Button>
                <DialogClose asChild>
                  <Button type="button" variant="ghost" className="ml-auto h-10">
                    <XIcon aria-hidden="true" />
                    Close
                  </Button>
                </DialogClose>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}
