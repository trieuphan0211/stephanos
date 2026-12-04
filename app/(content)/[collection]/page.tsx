import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EntryList } from '@/components/EntryList'
import { ExperimentCompare } from '@/components/experiments/ExperimentCompare'
import { PageHead } from '@/components/PageHead'
import { COLLECTION_INTRO } from '@/lib/collection-intro'
import { facetDefs, sortForView, toListItem, viewFor } from '@/lib/list-items'
import { COLLECTION_NAMES, COLLECTIONS, isCollectionName, type CollectionName } from '@/lib/schemas/collections'
import { SECTION_LABEL } from '@/lib/sections'
import { isPageShown } from '@/lib/pages'
import { getVisible, isCollectionPublic } from '@/lib/visibility'

// Trang danh sách dùng chung cho mọi collection CÔNG KHAI.
// Collection luôn private / khu vực bị tắt → 404 (không render gì).

// 404 THẬT (check:private dựa vào đó) do proxy.ts trả trước khi stream; notFound() ở đây là lớp hai.
// loading.tsx cạnh trang hiện khung tải khi điều hướng.
export const instant = false

function publicCollection(name: string): CollectionName | null {
  return isCollectionName(name) && isCollectionPublic(name) ? name : null
}

export async function generateStaticParams() {
  // timeline và photos có route tĩnh riêng (app/(about)/timeline, app/(content)/photos), không sinh lại ở đây.
  const names = COLLECTION_NAMES.filter((c) => isCollectionPublic(c) && c !== 'timeline' && c !== 'photos')
  // Cache Components yêu cầu ít nhất 1 param.
  return (names.length ? names : ['projects']).map((collection) => ({ collection }))
}

export async function generateMetadata({ params }: PageProps<'/[collection]'>): Promise<Metadata> {
  const c = publicCollection((await params).collection)
  if (!c) return { title: 'Not found' }
  return {
    title: COLLECTIONS[c].label,
    description: `${COLLECTIONS[c].label}: ${SECTION_LABEL[COLLECTIONS[c].section]} in Phan Ngoc Trieu's Stephanos notebook.`,
    alternates: { canonical: `/${c}` },
  }
}

export default async function CollectionPage({ params }: PageProps<'/[collection]'>) {
  const c = publicCollection((await params).collection)
  if (!c || !(await isPageShown(c))) notFound()
  const visible = await getVisible(c, 'public')
  const items = sortForView(
    c,
    visible.map((e) => toListItem(e)),
  )
  return (
    <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
      <PageHead
        crumbs={[{ label: 'Stephanos', href: '/' }, { label: SECTION_LABEL[COLLECTIONS[c].section] }]}
        title={COLLECTIONS[c].label}
        standfirst={COLLECTION_INTRO[c]}
        count={items.length > 0 ? { value: items.length, unit: 'items' } : undefined}
      />
      {c === 'experiments' && <ExperimentCompare entries={visible} />}
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-8 text-muted-foreground">Nothing here yet.</p>
      ) : (
        <EntryList items={items} facets={facetDefs(c, items)} countInHead view={viewFor(c)} />
      )}
    </div>
  )
}
