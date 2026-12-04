import { cn } from '@/lib/utils'

// Khung tải (loading.tsx): giữ đúng bố cục của trang thật để nội dung hiện ra không làm nhảy trang.
// Chỉ nhấp nháy khi người dùng không tắt chuyển động (motion-safe). Trình đọc màn hình nghe "Đang tải".

export function Bone({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('rounded-md bg-muted motion-safe:animate-pulse', className)} />
}

function Status({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cn('min-h-[70dvh]', className)}>
      <span className="sr-only">Đang tải…</span>
      {children}
    </div>
  )
}

/** Đầu trang: đường dẫn vị trí, tiêu đề, câu dẫn (khớp PageHead). */
function HeadBones({ crumbs = true }: { crumbs?: boolean }) {
  return (
    <div className="mb-10 grid gap-5">
      {crumbs && <Bone className="h-4 w-40" />}
      <div className="grid gap-3">
        <Bone className="h-11 w-full max-w-md sm:h-14" />
        <Bone className="h-5 w-full max-w-xl" />
      </div>
    </div>
  )
}

/** Danh sách: ô lọc rồi các dòng. */
export function ListSkeleton({ crumbs, rows = 8 }: { crumbs?: boolean; rows?: number }) {
  return (
    <Status>
      <HeadBones crumbs={crumbs} />
      <Bone className="mb-8 h-10 w-full" />
      <div className="grid divide-y divide-border border-y border-border">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="grid gap-2 py-4">
            <Bone className={cn('h-5', i % 3 === 0 ? 'w-2/3' : i % 3 === 1 ? 'w-1/2' : 'w-3/5')} />
            <Bone className="h-4 w-1/3" />
          </div>
        ))}
      </div>
    </Status>
  )
}

/** Trang đọc một mục: tiêu đề, thân bài, cột thông tin. */
export function ArticleSkeleton({ crumbs }: { crumbs?: boolean }) {
  return (
    <Status>
      <HeadBones crumbs={crumbs} />
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <div className="grid max-w-prose gap-3">
          {Array.from({ length: 9 }, (_, i) => (
            <Bone key={i} className={cn('h-4', i % 4 === 3 ? 'w-2/3' : 'w-full')} />
          ))}
        </div>
        <Bone className="h-56 w-full rounded-xl max-lg:order-first" />
      </div>
    </Status>
  )
}

/** Trang tổng hợp nhiều khối (trang chủ, /life, /about, Hôm nay, tổng quan admin). */
export function PanelsSkeleton({ crumbs, panels = 4 }: { crumbs?: boolean; panels?: number }) {
  return (
    <Status>
      <HeadBones crumbs={crumbs} />
      <div className="grid gap-6 lg:grid-cols-2">
        {Array.from({ length: panels }, (_, i) => (
          <Bone key={i} className="h-48 w-full rounded-xl" />
        ))}
      </div>
    </Status>
  )
}

/** Bảng (admin): đầu bảng rồi các dòng. */
export function TableSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <Status>
      <HeadBones crumbs={false} />
      <div className="grid gap-3 rounded-xl border border-border p-4">
        <Bone className="h-4 w-1/3" />
        {Array.from({ length: rows }, (_, i) => (
          <Bone key={i} className="h-8 w-full" />
        ))}
      </div>
    </Status>
  )
}

/** Khung trang public: cùng lề với các trang nội dung. */
export function PublicFrame({ children }: { children: React.ReactNode }) {
  return <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">{children}</div>
}

/** Form sửa / tạo mới: các nhóm trường. */
export function FormSkeleton() {
  return (
    <Status>
      <HeadBones crumbs={false} />
      <div className="grid max-w-[52rem] gap-6">
        {[3, 4, 2].map((n, i) => (
          <div key={i} className="grid gap-4 rounded-xl border border-border p-6">
            <Bone className="h-5 w-24" />
            {Array.from({ length: n }, (_, j) => (
              <Bone key={j} className="h-10 w-full" />
            ))}
          </div>
        ))}
      </div>
    </Status>
  )
}
