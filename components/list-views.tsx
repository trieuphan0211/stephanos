import Link from 'next/link'
import type { Route } from 'next'
import { AwardIcon, ExternalLinkIcon } from 'lucide-react'
import { Badge as FlagBadge } from '@/components/Badge'
import type { ListFlag, ListItem } from '@/components/EntryList'
import { ProgressBar } from '@/components/ProgressBar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

// Các kiểu hiển thị danh sách theo CHỨC NĂNG của từng collection (chọn ở lib/list-items.ts viewFor):
//   table (papers: tra cứu)      index (khái niệm: chỉ mục theo lĩnh vực)   progress (học tập: tiến độ)
//   magazine (blog: đọc bài)     shelf (sách, media: kệ theo trạng thái)    goals (mục tiêu + kết quả then chốt)
//   links (bookmarks: mở link)   quotes (câu trích chữ lớn)                 badges (thành tích)
// Mỗi mục có id = slug (neo cho URL cũ của collection không có trang chi tiết) và sáng viền khi là :target.

type ViewProps = { items: ListItem[]; Heading: 'h2' | 'h3' }

const FLAG_LABEL: Record<ListFlag, { text: string; tone: 'private' | 'draft' | 'neutral' }> = {
  private: { text: 'riêng tư', tone: 'private' },
  draft: { text: 'nháp', tone: 'draft' },
  off: { text: 'khu vực đang tắt', tone: 'neutral' },
}

/** Nhãn riêng tư / nháp (chỉ sổ tay riêng và admin truyền flags). */
export function Flags({ flags }: { flags?: ListFlag[] }) {
  if (!flags || flags.length === 0) return null
  return (
    <span className="relative z-10 inline-flex flex-wrap gap-1">
      {flags.map((f) => (
        <FlagBadge key={f} tone={FLAG_LABEL[f].tone}>
          {FLAG_LABEL[f].text}
        </FlagBadge>
      ))}
    </span>
  )
}

/** Link tiêu đề phủ cả khối cha (after:inset-0) để bấm ở đâu cũng mở bài. Không có trang chi tiết thì là chữ. */
export function StretchedLink({ href, children, className }: { href: string | null; children: React.ReactNode; className?: string }) {
  if (!href) return <span className={cn('text-foreground', className)}>{children}</span>
  return (
    <Link
      href={href as Route}
      data-slot="entry-link"
      className={cn("text-foreground outline-none after:absolute after:inset-0 after:rounded-[inherit] after:content-['']", className)}
    >
      {children}
    </Link>
  )
}

/** Gom mục liền nhau cùng `group` (danh sách đã được xếp sẵn ở server). */
function groupsOf(items: ListItem[]): [string, ListItem[]][] {
  const out: [string, ListItem[]][] = []
  for (const i of items) {
    const g = i.group ?? ''
    if (out.at(-1)?.[0] === g) out.at(-1)![1].push(i)
    else out.push([g, [i]])
  }
  return out
}

const anchor = 'scroll-mt-24 target:ring-2 target:ring-brand/60'

function Grouped({ items, children }: { items: ListItem[]; children: (items: ListItem[], Item: 'h3') => React.ReactNode }) {
  return (
    <div className="grid gap-12">
      {groupsOf(items).map(([g, list]) => (
        <section key={g} aria-label={g}>
          <h2 className="mb-4 flex items-baseline gap-3 text-2xl">
            {g}
            <span className="text-sm font-normal text-muted-foreground tabular-nums">{list.length}</span>
          </h2>
          {children(list, 'h3')}
        </section>
      ))}
    </div>
  )
}

/* ── Papers: bảng tra cứu ─────────────────────────────────────────────────── */
export function TableView({ items }: ViewProps) {
  return (
    <div className="-mx-3 overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border text-sm text-muted-foreground">
            <th scope="col" className="px-3 py-2 font-medium">
              Paper
            </th>
            <th scope="col" className="hidden px-3 py-2 font-medium sm:table-cell">
              Năm
            </th>
            <th scope="col" className="hidden px-3 py-2 font-medium md:table-cell">
              Trạng thái
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr
              key={i.id}
              id={i.slug}
              className={cn('relative border-b border-border align-top transition-colors has-[a:hover]:bg-muted/60', anchor)}
            >
              <td className="px-3 py-4">
                <div className="grid gap-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <StretchedLink href={i.href} className="font-semibold">
                      {i.title}
                    </StretchedLink>
                    <Flags flags={i.flags} />
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {i.meta?.authors}
                    {i.meta?.venue && <span className="text-foreground-2">, {i.meta.venue}</span>}
                  </span>
                  <span className="text-sm text-muted-foreground sm:hidden">
                    {i.date}
                    {i.badge && `, ${i.badge}`}
                  </span>
                </div>
              </td>
              <td className="hidden px-3 py-4 text-sm text-foreground-2 tabular-nums sm:table-cell">{i.date}</td>
              <td className="hidden px-3 py-4 md:table-cell">{i.badge && <Badge variant="secondary">{i.badge}</Badge>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ── Khái niệm: chỉ mục theo lĩnh vực ─────────────────────────────────────── */
export function IndexView({ items }: ViewProps) {
  return (
    <Grouped items={items}>
      {(list) => (
        <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((i) => (
            <li key={i.id} id={i.slug} className={cn('relative grid content-start gap-0.5 rounded-md', anchor)}>
              {/* Mục chỉ mục là link, không phải tiêu đề: tiêu đề của khối là tên lĩnh vực. */}
              <StretchedLink href={i.href} className="font-semibold">
                {i.title}
              </StretchedLink>
              {i.meta?.aliases && <p className="text-sm text-muted-foreground">{i.meta.aliases}</p>}
              <Flags flags={i.flags} />
            </li>
          ))}
        </ul>
      )}
    </Grouped>
  )
}

/* ── Học tập: tiến độ ─────────────────────────────────────────────────────── */
export function ProgressView({ items }: ViewProps) {
  return (
    <Grouped items={items}>
      {(list, H) => (
        <ul className="grid border-t border-border">
          {list.map((i) => (
            <li
              key={i.id}
              id={i.slug}
              className={cn(
                'relative grid gap-2 border-b border-border py-4 has-[a:hover]:bg-muted/60 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-center sm:gap-8',
                anchor,
              )}
            >
              <div className="grid gap-1">
                <H className="text-base font-semibold tracking-normal">
                  <StretchedLink href={i.href}>{i.title}</StretchedLink>
                </H>
                <span className="text-sm text-muted-foreground">{i.summary.slice(1).join(', ')}</span>
                <Flags flags={i.flags} />
              </div>
              <ProgressBar value={i.progress ?? 0} label={`Tiến độ ${i.title}`} />
            </li>
          ))}
        </ul>
      )}
    </Grouped>
  )
}

/* ── Blog: danh sách bài kiểu tạp chí ─────────────────────────────────────── */
export function MagazineView({ items, Heading }: ViewProps) {
  return (
    <ul className="grid">
      {items.map((i) => (
        <li
          key={i.id}
          id={i.slug}
          className={cn('relative grid gap-3 border-t border-border py-8 lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-10', anchor)}
        >
          <div className="flex flex-wrap items-center gap-3 lg:grid lg:content-start lg:gap-2">
            {i.date && (
              <time className="text-sm text-muted-foreground tabular-nums" dateTime={i.date}>
                {i.date}
              </time>
            )}
            {i.badge && <span className="text-sm text-muted-foreground">{i.badge}</span>}
          </div>
          <div className="grid max-w-prose gap-3">
            <Heading className="text-2xl leading-tight lg:text-3xl">
              <StretchedLink href={i.href}>{i.title}</StretchedLink>
            </Heading>
            {i.summary[0] && <p className="font-serif text-lg text-foreground-2">{i.summary[0]}</p>}
            <Flags flags={i.flags} />
          </div>
        </li>
      ))}
    </ul>
  )
}

/* ── Sách, media: kệ theo trạng thái ──────────────────────────────────────── */
export function ShelfView({ items }: ViewProps) {
  return (
    <Grouped items={items}>
      {(list, H) => (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {list.map((i) => (
            <li
              key={i.id}
              id={i.slug}
              className={cn(
                'relative flex aspect-[2/3] flex-col justify-between gap-3 overflow-hidden rounded-md border border-border bg-card p-4 pl-5 transition-transform duration-200 ease-out before:absolute before:inset-y-0 before:left-0 before:w-1.5 before:bg-brand/70 hover:-translate-y-0.5 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring',
                anchor,
              )}
            >
              <H className="line-clamp-5 font-serif text-lg leading-snug font-medium tracking-normal">
                <StretchedLink href={i.href}>{i.title}</StretchedLink>
              </H>
              <div className="grid gap-1 text-sm">
                {i.summary[0] && <span className="line-clamp-2 text-foreground-2">{i.summary[0]}</span>}
                {i.date && <span className="text-muted-foreground tabular-nums">{i.date}</span>}
                <Flags flags={i.flags} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Grouped>
  )
}

/* ── Mục tiêu: mỗi mục tiêu kèm các kết quả then chốt ─────────────────────── */
export function GoalsView({ items, Heading }: ViewProps) {
  return (
    <ul className="grid gap-10">
      {items.map((i) => (
        <li key={i.id} id={i.slug} className={cn('grid gap-4 border-t border-border pt-6', anchor)}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="grid gap-1">
              <Heading className="text-2xl">
                {i.href ? (
                  <Link href={i.href as Route} className="text-foreground">
                    {i.title}
                  </Link>
                ) : (
                  i.title
                )}
              </Heading>
              <span className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                {i.date}
                {i.summary[0] && <span>{i.summary[0]}</span>}
                {i.badge && <Badge variant="secondary">{i.badge}</Badge>}
                <Flags flags={i.flags} />
              </span>
            </div>
            <span className="text-3xl font-semibold text-foreground tabular-nums">
              {Math.round(i.progress ?? 0)}
              <span className="text-base font-normal text-muted-foreground">%</span>
            </span>
          </div>
          {(i.parts?.length ?? 0) > 0 && (
            <ul className="grid gap-3">
              {i.parts!.map((k) => (
                <li key={k.text} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-center sm:gap-8">
                  <span className="text-foreground-2">{k.text}</span>
                  <ProgressBar value={k.progress} label={k.text} />
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  )
}

/* ── Bookmarks: mở thẳng link ngoài, gom theo nhóm ────────────────────────── */
export function LinksView({ items }: ViewProps) {
  return (
    <Grouped items={items}>
      {(list, H) => (
        <ul className="grid border-t border-border">
          {list.map((i) => (
            <li key={i.id} id={i.slug} className={cn('grid gap-1.5 border-b border-border py-6', anchor)}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <H className="text-base font-semibold tracking-normal">
                  <a href={i.url} rel="noopener noreferrer" target="_blank" className="inline-flex items-center gap-1.5 py-1 text-foreground">
                    {i.title}
                    <ExternalLinkIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
                    <span className="sr-only">(mở tab mới)</span>
                  </a>
                </H>
                <span className="text-sm text-muted-foreground">{i.meta?.domain}</span>
                <Flags flags={i.flags} />
                {i.href && (
                  <Link href={i.href as Route} className="text-sm text-muted-foreground">
                    Chi tiết
                  </Link>
                )}
              </div>
              {/* Một dòng mô tả, đủ để nhớ vì sao lưu link; câu đầy đủ trong thuộc tính title. */}
              {i.summary[0] && (
                <p className="line-clamp-1 max-w-prose text-sm text-foreground-2" title={i.summary[0]}>
                  {i.summary[0]}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Grouped>
  )
}

/* ── Quotes: câu trích chữ lớn ────────────────────────────────────────────── */
export function QuotesView({ items }: ViewProps) {
  return (
    <ul className="grid">
      {items.map((i) => (
        <li key={i.id} id={i.slug} className={cn('border-t border-border py-10', anchor)}>
          <figure className="grid max-w-3xl gap-4">
            <blockquote className="font-serif text-2xl leading-snug text-foreground lg:text-3xl">“{i.title}”</blockquote>
            <figcaption className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-muted-foreground">
              {i.summary[0] && <span className="text-foreground-2">{i.summary[0]}</span>}
              {i.summary[1] && <cite className="not-italic">{i.summary[1]}</cite>}
              <Flags flags={i.flags} />
              {i.href && (
                <Link href={i.href as Route} className="text-muted-foreground">
                  Chi tiết
                </Link>
              )}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}

/* ── Thành tích: huy hiệu ─────────────────────────────────────────────────── */
export function BadgesView({ items, Heading }: ViewProps) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((i) => (
        <li key={i.id} id={i.slug} className={cn('flex gap-4 rounded-xl border border-border p-5', anchor)}>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand/15 text-brand">
            <AwardIcon aria-hidden="true" className="size-6" />
          </span>
          <div className="grid min-w-0 gap-1">
            <Heading className="text-lg tracking-normal">
              {i.href ? (
                <Link href={i.href as Route} className="text-foreground">
                  {i.title}
                </Link>
              ) : (
                i.title
              )}
            </Heading>
            <span className="text-sm text-muted-foreground">{[i.summary[0], i.date?.slice(0, 4)].filter(Boolean).join(', ')}</span>
            <Flags flags={i.flags} />
            {i.url && (
              <a
                href={i.url}
                rel="noopener noreferrer"
                target="_blank"
                className="inline-flex w-fit items-center gap-1.5 py-1 text-sm text-foreground"
              >
                Xác minh
                <ExternalLinkIcon aria-hidden="true" className="size-3.5" />
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
