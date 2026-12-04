import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHead } from '@/components/PageHead'
import { tagHref } from '@/components/TagList'
import { publicTags } from '@/lib/public'

export const metadata: Metadata = { title: 'Tags', description: 'Every tag in the Stephanos notebook.' }

/** Mọi tag công khai: lưới ô bấm được, mỗi ô một tag và số mục, nhiều nhất trước. */
export default async function TagsPage() {
  const tags = await publicTags()
  return (
    <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
      <PageHead
        crumbs={[{ label: 'Stephanos', href: '/' }]}
        title="Tags"
        standfirst="Topics that run across the notebook."
        count={tags.length > 0 ? { value: tags.length, unit: 'tags' } : undefined}
      />
      {tags.length === 0 ? (
        <p className="text-muted-foreground">No tags yet.</p>
      ) : (
        <ul aria-label="Tags" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {tags.map(({ tag, count }) => (
            <li key={tag}>
              <Link
                href={tagHref(tag)}
                data-slot="tag-tile"
                className="flex h-full items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-foreground transition-[border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-brand/50"
              >
                <span className="min-w-0 truncate font-medium">
                  <span className="text-brand">#</span>
                  {tag}
                </span>
                <span className="shrink-0 text-sm text-muted-foreground tabular-nums">{count}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
