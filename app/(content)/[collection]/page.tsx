import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EntryList, type ListView } from '@/components/EntryList'
import { PageHead } from '@/components/PageHead'
import { COLLECTION_INTRO } from '@/lib/collection-intro'
import { facetDefs, toListItem } from '@/lib/list-items'
import { COLLECTION_NAMES, COLLECTIONS, isCollectionName, type CollectionName } from '@/lib/schemas/collections'
import { SECTION_LABEL } from '@/lib/sections'
import { getVisible, isCollectionPublic } from '@/lib/visibility'

// Trang danh sách dùng chung cho mọi collection CÔNG KHAI.
// Collection luôn private / khu vực bị tắt → 404 (không render gì).

/** Collection hiển thị dạng lưới card; còn lại dạng hàng. */
const CARD_VIEW: ReadonlySet<CollectionName> = new Set(['projects', 'papers', 'concepts', 'learning', 'blog', 'books', 'media', 'travel', 'achievements'])

function publicCollection(name: string): CollectionName | null {
  return isCollectionName(name) && isCollectionPublic(name) ? name : null
}

export async function generateStaticParams() {
  const names = COLLECTION_NAMES.filter(isCollectionPublic)
  // Cache Components yêu cầu ít nhất 1 param.
  return (names.length ? names : ['projects']).map((collection) => ({ collection }))
}

export async function generateMetadata({ params }: PageProps<'/[collection]'>): Promise<Metadata> {
  const c = publicCollection((await params).collection)
  if (!c) return { title: 'Không tìm thấy' }
  return {
    title: COLLECTIONS[c].label,
    description: `${COLLECTIONS[c].label}: ${SECTION_LABEL[COLLECTIONS[c].section]} trong sổ tay Stephanos của Phan Ngọc Triệu.`,
    alternates: { canonical: `/${c}` },
  }
}

export default async function CollectionPage({ params }: PageProps<'/[collection]'>) {
  const c = publicCollection((await params).collection)
  if (!c) notFound()
  const items = (await getVisible(c, 'public')).map((e) => toListItem(e))
  return (
    <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
      <PageHead
        crumbs={[{ label: 'Stephanos', href: '/' }, { label: SECTION_LABEL[COLLECTIONS[c].section] }]}
        title={COLLECTIONS[c].label}
        standfirst={COLLECTION_INTRO[c]}
        count={items.length > 0 ? { value: items.length, unit: 'mục' } : undefined}
      />
      {items.length === 0 ? (
        <p className="standfirst">Chưa có mục nào ở đây.</p>
      ) : (
        <EntryList items={items} facets={facetDefs(c, items)} countInHead view={(CARD_VIEW.has(c) ? 'cards' : 'rows') satisfies ListView} />
      )}
    </div>
  )
}
