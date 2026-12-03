import Link from 'next/link'
import type { Route } from 'next'
import { Badge } from '@/components/ui/badge'

export const tagHref = (tag: string) => `/tags/${encodeURIComponent(tag)}` as Route

/**
 * Danh sách tag dạng viên (Badge viền), mỗi tag là một liên kết tới trang tag.
 * `linked={false}` (sổ tay riêng): chỉ hiện chữ, vì trang tag là trang public, tag riêng tư sẽ 404.
 */
export function TagList({ tags, linked = true }: { tags: string[]; linked?: boolean }) {
  if (tags.length === 0) return null
  return (
    <ul aria-label="Tags" className="flex flex-wrap gap-1.5">
      {tags.map((t) => (
        <li key={t}>
          {linked ? (
            <Badge asChild variant="outline" className="h-6 px-2.5 font-normal text-muted-foreground hover:border-brand/50 hover:text-foreground">
              <Link href={tagHref(t)} data-slot="tag-link">
                #{t}
              </Link>
            </Badge>
          ) : (
            <Badge variant="outline" className="h-6 px-2.5 font-normal text-muted-foreground">
              #{t}
            </Badge>
          )}
        </li>
      ))}
    </ul>
  )
}
