import Link from 'next/link'
import type { Route } from 'next'

export const tagHref = (tag: string) => `/tags/${encodeURIComponent(tag)}` as Route

/** Danh sách tag (chỉ là liên kết chữ, không đóng hộp). `counts` + size="lg" dùng ở trang /tags. */
export function TagList({ tags, counts, size = 'sm' }: { tags: string[]; counts?: Record<string, number>; size?: 'sm' | 'lg' }) {
  if (tags.length === 0) return null
  const lg = size === 'lg'
  return (
    <ul aria-label="Tags" className={`face-label flex flex-wrap ${lg ? 'gap-x-xl gap-y-sm' : 'gap-x-lg gap-y-xs'}`}>
      {tags.map((t) => (
        <li key={t} className="inline-flex items-baseline gap-2xs">
          <Link href={tagHref(t)} className={lg ? 'face-display no-underline-link text-2xl text-ink' : 'text-sm text-ink'}>
            #{t}
          </Link>
          {counts?.[t] !== undefined && <span className={`tabular text-muted-foreground ${lg ? 'text-sm' : 'text-xs'}`}>{counts[t]}</span>}
        </li>
      ))}
    </ul>
  )
}
