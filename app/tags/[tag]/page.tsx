import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EntryList } from '@/components/EntryList'
import { PageHead } from '@/components/PageHead'
import { Badge } from '@/components/ui/badge'
import { sortForView, toListItem, viewFor } from '@/lib/list-items'
import { publicByTag, publicTags } from '@/lib/public'
import { COLLECTION_NAMES, COLLECTIONS, type CollectionName } from '@/lib/schemas/collections'

const decode = (raw: string) => {
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

export async function generateStaticParams() {
  const tags = await publicTags()
  return tags.length ? tags.map((t) => ({ tag: t.tag })) : [{ tag: '__none__' }]
}

export async function generateMetadata({ params }: PageProps<'/tags/[tag]'>): Promise<Metadata> {
  const tag = decode((await params).tag)
  return { title: `#${tag}`, description: `Everything tagged #${tag} in the Stephanos notebook.` }
}

export default async function TagPage({ params }: PageProps<'/tags/[tag]'>) {
  const tag = decode((await params).tag)
  const entries = await publicByTag(tag)
  if (entries.length === 0) notFound()
  return (
    <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
      <PageHead
        crumbs={[
          { label: 'Stephanos', href: '/' },
          { label: 'Tags', href: '/tags' },
        ]}
        title={`#${tag}`}
        count={{ value: entries.length, unit: 'items' }}
      />
      <div className="grid gap-14">
        {COLLECTION_NAMES.map((c) => {
          const items = sortForView(
            c,
            entries.filter((e) => e.collection === c).map((e) => toListItem(e)),
          )
          if (items.length === 0) return null
          return (
            <section key={c} aria-labelledby={`tag-${c}`} className="grid gap-5">
              <div className="flex items-center gap-3">
                <h2 id={`tag-${c}`} className="text-2xl">
                  {COLLECTIONS[c].label}
                </h2>
                <Badge variant="secondary" className="tabular-nums">
                  {items.length}
                </Badge>
              </div>
              <EntryList items={items} facets={[]} headingLevel={3} view={tagView(c)} />
            </section>
          )
        })}
      </div>
    </div>
  )
}

/** Trang tag gom nhiều collection dưới tiêu đề h2: chỉ dùng các kiểu không tự tạo nhóm h2 riêng. */
function tagView(c: CollectionName) {
  const v = viewFor(c)
  return v === 'cards' || v === 'table' || v === 'magazine' || v === 'quotes' || v === 'badges' || v === 'goals' ? v : 'rows'
}
