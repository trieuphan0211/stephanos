import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EntryList } from '@/components/EntryList'
import { facetDefs, toListItem } from '@/lib/list-items'
import { COLLECTION_NAMES, COLLECTIONS, isCollectionName, type CollectionName } from '@/lib/schemas/collections'
import { SECTION_LABEL } from '@/lib/sections'
import { getVisible, isCollectionPublic } from '@/lib/visibility'

// Trang danh sách dùng chung cho mọi collection CÔNG KHAI.
// Collection luôn private / khu vực bị tắt → 404 (không render gì).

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
    <>
      <p className="muted">{SECTION_LABEL[COLLECTIONS[c].section]}</p>
      <h1>{COLLECTIONS[c].label}</h1>
      {items.length === 0 ? <p>Chưa có mục nào.</p> : <EntryList items={items} facets={facetDefs(c, items)} />}
    </>
  )
}
