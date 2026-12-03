import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PlusIcon } from 'lucide-react'
import { EntryList, type ListFlag } from '@/components/EntryList'
import { ExperimentCompare } from '@/components/experiments/ExperimentCompare'
import { PageHead } from '@/components/PageHead'
import { Button } from '@/components/ui/button'
import { requireOwner } from '@/lib/auth/server'
import { COLLECTION_INTRO } from '@/lib/collection-intro'
import { facetDefs, sortForView, toListItem, viewFor } from '@/lib/list-items'
import { ME } from '@/lib/me-nav'
import { COLLECTIONS, isCollectionName } from '@/lib/schemas/collections'
import { getVisible } from '@/lib/visibility'

// Danh sách một collection trong sổ tay riêng: giống trang public, nhưng có MỌI mục (riêng tư, nháp có nhãn).

export async function generateMetadata({ params }: PageProps<'/me/[collection]'>): Promise<Metadata> {
  const { collection } = await params
  return { title: isCollectionName(collection) ? COLLECTIONS[collection].label : 'Không tìm thấy' }
}

export default async function MeCollection({ params }: PageProps<'/me/[collection]'>) {
  const owner = await requireOwner()
  const { collection: c } = await params
  if (!isCollectionName(c)) notFound()
  const meta = COLLECTIONS[c]
  const list = await getVisible(c, owner)
  const items = sortForView(
    c,
    list.map((e) => {
      const flags: ListFlag[] = []
      // Collection luôn riêng tư thì nhãn "riêng tư" trên từng mục là thừa.
      if (e.private && !meta.alwaysPrivate) flags.push('private')
      if (e.draft) flags.push('draft')
      return { ...toListItem(e, `${ME}/${c}/${e.slug}`), flags }
    }),
  )
  return (
    <>
      <div className="mb-2 flex justify-end">
        <Button asChild className="h-10 px-4">
          <Link href={`/admin/${c}/new` as Route}>
            <PlusIcon aria-hidden="true" />
            Viết mục mới
          </Link>
        </Button>
      </div>
      <PageHead
        crumbs={[{ label: 'Sổ tay của tôi', href: ME }]}
        title={meta.label}
        standfirst={COLLECTION_INTRO[c]}
        count={items.length > 0 ? { value: items.length, unit: 'mục' } : undefined}
      />
      {c === 'experiments' && <ExperimentCompare entries={list} />}
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-8 text-muted-foreground">Chưa có mục nào ở đây.</p>
      ) : (
        <EntryList items={items} facets={facetDefs(c, items)} countInHead view={viewFor(c)} />
      )}
    </>
  )
}
