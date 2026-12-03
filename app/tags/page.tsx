import type { Metadata } from 'next'
import { PageHead } from '@/components/PageHead'
import { TagList } from '@/components/TagList'
import { publicTags } from '@/lib/public'

export const metadata: Metadata = { title: 'Tags', description: 'Mọi tag trong sổ tay Stephanos.' }

export default async function TagsPage() {
  const tags = await publicTags()
  return (
    <div className="container-page pt-2xl pb-(--section-gap-s)">
      <PageHead crumbs={[{ label: 'Stephanos', href: '/' }]} title="Tags" />
      {tags.length === 0 ? (
        <p className="standfirst">Chưa có tag nào.</p>
      ) : (
        <TagList size="lg" tags={tags.map((t) => t.tag)} counts={Object.fromEntries(tags.map((t) => [t.tag, t.count]))} />
      )}
    </div>
  )
}
