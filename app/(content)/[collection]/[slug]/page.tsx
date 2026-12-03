import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ConceptLinks } from '@/components/ConceptLinks'
import { EntryExtras, EntryFacts, entryDescription } from '@/components/EntryMeta'
import { Markdown } from '@/components/Markdown'
import { PageHead } from '@/components/PageHead'
import { TagList } from '@/components/TagList'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { dateLabel, DISPLAY, REFERENCES, summaryText } from '@/lib/display'
import { publicBacklinks, publicSlugs, publicTitles, renderPublicMarkdown } from '@/lib/public'
import { COLLECTION_NAMES, COLLECTIONS, isCollectionName, type CollectionName } from '@/lib/schemas/collections'
import { getVisibleEntry, isCollectionPublic } from '@/lib/visibility'

// Trang chi tiết dùng chung. Chỉ đọc qua nhánh 'public' → entry private/nháp trả 404.

// Entry private/nháp/không tồn tại phải trả 404 THẬT (check:private dựa vào đó); <Suspense> sẽ biến nó thành 200.
export const instant = false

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
  const publicRefs = Object.fromEntries(await Promise.all(targets.map(async (t) => [t, await publicSlugs(t)] as const)))
  const html = await renderPublicMarkdown(e.body)
  const when = dateLabel(e.collection, e.date, data)
  // Concept: khái niệm liên quan (theo tiêu đề) và backlinks, chỉ từ entry công khai.
  const concept =
    e.collection === 'concepts'
      ? await Promise.all([publicTitles('concepts', (data.related as string[] | undefined) ?? []), publicBacklinks(e.slug)])
      : null

  return (
    <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
      <article>
        <PageHead
          crumbs={[{ label: 'Stephanos', href: '/' }, { label: COLLECTIONS[e.collection].label, href: `/${e.collection}` }]}
          title={e.title}
          aside={when && <time dateTime={when}>{when}</time>}
          standfirst={entryDescription(data)}
        />
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-x-12">
          <div className="grid min-w-0 grid-cols-1 gap-12">
            <Markdown html={html} />
            <EntryExtras data={data} />
            {concept && <ConceptLinks related={concept[0]} backlinks={concept[1]} />}
          </div>
          <aside aria-labelledby="facts" className="min-w-0 lg:sticky lg:top-24">
            <Card className="gap-4">
              <CardHeader>
                <CardTitle id="facts" className="text-base font-semibold">
                  Thông tin
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                <EntryFacts collection={e.collection} data={data} publicRefs={publicRefs} />
                <TagList tags={e.tags} />
              </CardContent>
            </Card>
          </aside>
        </div>
      </article>
    </div>
  )
}
