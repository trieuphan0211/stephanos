import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EntryMeta } from '@/components/EntryMeta'
import { Markdown } from '@/components/Markdown'
import { TagList } from '@/components/TagList'
import { DISPLAY, REFERENCES } from '@/lib/display'
import { publicSlugs, renderPublicMarkdown } from '@/lib/public'
import { COLLECTION_NAMES, COLLECTIONS, isCollectionName, type CollectionName } from '@/lib/schemas/collections'
import { getVisibleEntry, isCollectionPublic } from '@/lib/visibility'

// Trang chi tiết dùng chung. Chỉ đọc qua nhánh 'public' → entry private/nháp trả 404.

async function load(params: PageProps<'/[collection]/[slug]'>['params']) {
  const { collection, slug } = await params
  if (!isCollectionName(collection) || !isCollectionPublic(collection)) return null
  return getVisibleEntry(collection, slug, 'public')
}

export async function generateStaticParams() {
  const params: { collection: string; slug: string }[] = []
  for (const c of COLLECTION_NAMES.filter(isCollectionPublic)) {
    for (const slug of await publicSlugs(c)) params.push({ collection: c, slug })
  }
  // Cache Components yêu cầu ít nhất 1 param; param giả này luôn trả 404.
  return params.length ? params : [{ collection: 'projects', slug: '__none__' }]
}

export async function generateMetadata({ params }: PageProps<'/[collection]/[slug]'>): Promise<Metadata> {
  const e = await load(params)
  if (!e) return { title: 'Không tìm thấy' }
  const description = DISPLAY[e.collection].summary(e) || `${COLLECTIONS[e.collection].label} trong sổ tay Stephanos.`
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

  const targets = [...new Set(Object.values(REFERENCES[e.collection] ?? {}))] as CollectionName[]
  const publicRefs = Object.fromEntries(await Promise.all(targets.map(async (t) => [t, await publicSlugs(t)] as const)))
  const html = await renderPublicMarkdown(e.body)

  return (
    <article>
      <p>
        <Link href={`/${e.collection}` as Route}>← {COLLECTIONS[e.collection].label}</Link>
      </p>
      <h1>{e.title}</h1>
      {e.date && (
        <p className="muted">
          <time dateTime={e.date}>{e.date}</time>
        </p>
      )}
      <EntryMeta collection={e.collection} data={e.data as Record<string, unknown>} publicRefs={publicRefs} />
      <Markdown html={html} />
      <TagList tags={e.tags} />
    </article>
  )
}
