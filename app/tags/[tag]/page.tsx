import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EntryList } from '@/components/EntryList'
import { toListItem } from '@/lib/list-items'
import { publicByTag, publicTags } from '@/lib/public'
import { COLLECTION_NAMES, COLLECTIONS } from '@/lib/schemas/collections'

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
  return { title: `#${tag}`, description: `Mọi nội dung gắn tag #${tag} trong sổ tay Stephanos.` }
}

export default async function TagPage({ params }: PageProps<'/tags/[tag]'>) {
  const tag = decode((await params).tag)
  const entries = await publicByTag(tag)
  if (entries.length === 0) notFound()
  return (
    <>
      <p>
        <Link href={'/tags' as Route}>← Tags</Link>
      </p>
      <h1>#{tag}</h1>
      {COLLECTION_NAMES.map((c) => {
        const items = entries.filter((e) => e.collection === c).map((e) => toListItem(e))
        if (items.length === 0) return null
        return (
          <section key={c} aria-labelledby={`tag-${c}`}>
            <h2 id={`tag-${c}`}>{COLLECTIONS[c].label}</h2>
            <EntryList items={items} facets={[]} />
          </section>
        )
      })}
    </>
  )
}
