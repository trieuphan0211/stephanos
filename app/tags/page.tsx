import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHead } from '@/components/PageHead'
import { tagHref } from '@/components/TagList'
import { publicTags } from '@/lib/public'

export const metadata: Metadata = { title: 'Tags', description: 'Mọi tag trong sổ tay Stephanos.' }

/** Mọi tag công khai: bảng nhiều cột, mỗi hàng một tag và số mục, nhiều nhất trước. */
export default async function TagsPage() {
  const tags = await publicTags()
  return (
    <div className="container-page pt-2xl pb-(--section-gap-s)">
      <PageHead
        crumbs={[{ label: 'Stephanos', href: '/' }]}
        title="Tags"
        standfirst="Chủ đề xuyên suốt các phần của sổ tay."
        count={tags.length > 0 ? { value: tags.length, unit: 'tag' } : undefined}
      />
      {tags.length === 0 ? (
        <p className="standfirst">Chưa có tag nào.</p>
      ) : (
        <ul aria-label="Tags" className="-mx-md grid grid-cols-1 gap-x-(--gap-columns) border-t border-rule-2 sm:grid-cols-2 lg:grid-cols-3">
          {tags.map(({ tag, count }) => (
            <li key={tag} className="relative border-b border-rule transition-colors duration-(--dur-short) ease-out has-[a:hover]:bg-paper-2 has-[a:focus-visible]:bg-paper-2">
              <Link
                href={tagHref(tag)}
                className="flex items-baseline justify-between gap-md px-md py-md text-ink no-underline focus-visible:-outline-offset-2"
              >
                <span className="text-lg">
                  <span className="text-muted-foreground">#</span>
                  {tag}
                </span>
                <span className="tabular text-sm text-muted-foreground">{count} mục</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
