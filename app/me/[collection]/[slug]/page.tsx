import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ExternalLinkIcon, PencilIcon } from 'lucide-react'
import { Badge } from '@/components/Badge'
import { EntryView } from '@/components/EntryView'
import { Button } from '@/components/ui/button'
import { requireOwner } from '@/lib/auth/server'
import { REFERENCES } from '@/lib/display'
import { ME } from '@/lib/me-nav'
import { isPageShown } from '@/lib/pages'
import { ownerBacklinks, ownerSlugs, ownerTitles, renderOwnerMarkdown } from '@/lib/owner'
import { COLLECTIONS, isCollectionName, type CollectionName } from '@/lib/schemas/collections'
import { getVisibleEntry, isCollectionPublic, isEntryPublic } from '@/lib/visibility'

// Đọc một mục trong sổ tay riêng: y như trang public (EntryView dùng chung), thêm thanh trạng thái và nút Sửa.

export async function generateMetadata({ params }: PageProps<'/me/[collection]/[slug]'>): Promise<Metadata> {
  const owner = await requireOwner()
  const { collection, slug } = await params
  if (!isCollectionName(collection)) return { title: 'Không tìm thấy' }
  const e = await getVisibleEntry(collection, slug, owner)
  return { title: e?.title ?? 'Không tìm thấy' }
}

export default async function MeEntry({ params }: PageProps<'/me/[collection]/[slug]'>) {
  const owner = await requireOwner()
  const { collection: c, slug } = await params
  if (!isCollectionName(c)) notFound()
  const e = await getVisibleEntry(c, slug, owner)
  if (!e) notFound()

  const data = e.data as Record<string, unknown>
  const targets = [...new Set(Object.values(REFERENCES[c] ?? {}))] as CollectionName[]
  const [refs, html, concept] = await Promise.all([
    Promise.all(targets.map(async (t) => [t, await ownerSlugs(t, owner)] as const)).then(Object.fromEntries),
    renderOwnerMarkdown(e.body, owner),
    c === 'concepts'
      ? Promise.all([ownerTitles('concepts', (data.related as string[] | undefined) ?? [], owner), ownerBacklinks(e.slug, owner)])
      : null,
  ])
  const isPublic = isEntryPublic(e) && (await isPageShown(c))

  const toolbar = (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        {isPublic ? (
          <Badge>công khai</Badge>
        ) : (
          <>
            {(e.private || COLLECTIONS[c].alwaysPrivate) && <Badge tone="private">riêng tư</Badge>}
            {e.draft && <Badge tone="draft">nháp</Badge>}
            {!e.private && !e.draft && !COLLECTIONS[c].alwaysPrivate && (
              <Badge tone="draft">{isCollectionPublic(c) ? 'trang đang ẩn' : 'khu vực đang tắt'}</Badge>
            )}
          </>
        )}
        <span>{isPublic ? 'Khách cũng đọc được mục này.' : 'Chỉ bạn thấy mục này.'}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {isPublic && (
          <Button asChild variant="ghost" size="sm">
            <Link href={`/${c}/${e.slug}` as Route}>
              <ExternalLinkIcon aria-hidden="true" />
              Xem như khách
            </Link>
          </Button>
        )}
        <Button asChild size="sm">
          <Link href={`${ME}/${c}/${e.slug}/edit` as Route}>
            <PencilIcon aria-hidden="true" />
            Sửa
          </Link>
        </Button>
      </div>
    </div>
  )

  return (
    <EntryView
      entry={e}
      html={html}
      crumbs={[
        { label: 'Sổ tay của tôi', href: ME },
        { label: COLLECTIONS[c].label, href: `${ME}/${c}` },
      ]}
      refs={refs}
      concept={concept}
      base={ME}
      toolbar={toolbar}
    />
  )
}
