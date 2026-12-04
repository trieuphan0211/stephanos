import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { PageHead } from '@/components/PageHead'
import { requireOwner } from '@/lib/auth/server'
import { ME } from '@/lib/me-nav'
import { ownerSearch } from '@/lib/search'

// Kết quả tìm kiếm trong sổ tay riêng: mọi mục, kể cả riêng tư và nháp.

export const metadata: Metadata = { title: 'Search the notebook' }

export default async function MeSearch({ searchParams }: PageProps<'/me/search'>) {
  const owner = await requireOwner()
  const raw = (await searchParams).q
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? ''
  const hits = q ? await ownerSearch(q, owner, 50) : []
  return (
    <>
      <PageHead title="Search the notebook" standfirst={q ? `${hits.length} results for “${q}”, private entries included.` : 'Press Ctrl+K to search.'} />
      {hits.length > 0 && (
        <ul className="grid divide-y divide-border border-y border-border">
          {hits.map((h) => (
            <li key={`${h.collection}/${h.slug}`} className="flex items-baseline justify-between gap-6 py-3">
              <Link href={`${ME}/${h.collection}/${h.slug}` as Route} className="min-w-0 text-foreground">
                {h.title}
              </Link>
              <span className="shrink-0 text-sm text-muted-foreground">{h.kind}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
