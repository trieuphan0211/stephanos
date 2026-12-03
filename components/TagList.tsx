import Link from 'next/link'
import type { Route } from 'next'

export const tagHref = (tag: string) => `/tags/${encodeURIComponent(tag)}` as Route

export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null
  return (
    <ul aria-label="Tags" className="tag-list">
      {tags.map((t) => (
        <li key={t}>
          <Link href={tagHref(t)}>#{t}</Link>
        </li>
      ))}
    </ul>
  )
}
