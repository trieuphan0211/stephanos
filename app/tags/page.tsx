import type { Metadata } from 'next'
import Link from 'next/link'
import { tagHref } from '@/components/TagList'
import { publicTags } from '@/lib/public'

export const metadata: Metadata = { title: 'Tags', description: 'Mọi tag trong sổ tay Stephanos.' }

export default async function TagsPage() {
  const tags = await publicTags()
  return (
    <>
      <h1>Tags</h1>
      {tags.length === 0 ? (
        <p>Chưa có tag nào.</p>
      ) : (
        <ul className="tag-list">
          {tags.map((t) => (
            <li key={t.tag}>
              <Link href={tagHref(t.tag)}>
                #{t.tag} <span className="muted">({t.count})</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
