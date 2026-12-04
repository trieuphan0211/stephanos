import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EntryView } from '@/components/EntryView'
import { hasDetail } from '@/lib/entry-href'
import { DISPLAY, REFERENCES, summaryText } from '@/lib/display'
import { publicBacklinks, publicSlugs, publicTitles, renderPublicMarkdown } from '@/lib/public'
import { COLLECTION_NAMES, COLLECTIONS, isCollectionName, type CollectionName } from '@/lib/schemas/collections'
import { getVisibleEntry, isCollectionPublic } from '@/lib/visibility'

// Trang chi tiết dùng chung. Chỉ đọc qua nhánh 'public' → entry private/nháp trả 404.

// Entry private/nháp/không tồn tại: proxy.ts trả 404 THẬT trước khi stream (check:private dựa vào đó);
// notFound() ở đây là lớp hai. loading.tsx cạnh trang hiện khung tải khi điều hướng.
export const instant = false

async function load(params: PageProps<'/[collection]/[slug]'>['params']) {
  const { collection, slug } = await params
  // Collection không có trang chi tiết (lib/entry-href.ts): proxy đã chuyển hướng, đây là lớp hai.
  if (!isCollectionName(collection) || !isCollectionPublic(collection) || !hasDetail(collection)) return null
  return getVisibleEntry(collection, slug, 'public')
}

export async function generateStaticParams() {
  const params: { collection: string; slug: string }[] = []
  for (const c of COLLECTION_NAMES.filter((n) => isCollectionPublic(n) && hasDetail(n))) {
    for (const slug of await publicSlugs(c)) params.push({ collection: c, slug })
  }
  // Cache Components yêu cầu ít nhất 1 param; param giả này luôn trả 404.
  return params.length ? params : [{ collection: 'projects', slug: '__none__' }]
}

export async function generateMetadata({ params }: PageProps<'/[collection]/[slug]'>): Promise<Metadata> {
  const e = await load(params)
  if (!e) return { title: 'Không tìm thấy' }
  const description = summaryText(DISPLAY[e.collection].summary(e)) || `${COLLECTIONS[e.collection].label} trong sổ tay Stephanos.`
  return {
    title: e.title,
    description,
    alternates: { canonical: `/${e.collection}/${e.slug}` },
    openGraph: { title: e.title, description, type: e.collection === 'blog' ? 'article' : 'website' },
  }
}

export default async function EntryPage({ params }: PageProps<'/[collection]/[slug]'>) {
  const e = await load(params)
  if (!e) notFound()

  const data = e.data as Record<string, unknown>
  const targets = [...new Set(Object.values(REFERENCES[e.collection] ?? {}))] as CollectionName[]
  const refs = Object.fromEntries(await Promise.all(targets.map(async (t) => [t, await publicSlugs(t)] as const)))
  // Concept: khái niệm liên quan (theo tiêu đề) và backlinks, chỉ từ entry công khai.
  const concept =
    e.collection === 'concepts'
      ? await Promise.all([publicTitles('concepts', (data.related as string[] | undefined) ?? []), publicBacklinks(e.slug)])
      : null

  return (
    <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
      <EntryView
        entry={e}
        html={await renderPublicMarkdown(e.body)}
        crumbs={[
          { label: 'Stephanos', href: '/' },
          { label: COLLECTIONS[e.collection].label, href: `/${e.collection}` },
        ]}
        refs={refs}
        concept={concept}
      />
    </div>
  )
}
