import type { Metadata } from 'next'
import Link from 'next/link'
import type { Route } from 'next'
import { Suspense } from 'react'
import { SearchIcon } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { publicSearch } from '@/lib/search'
import { entryHref } from '@/lib/entry-href'

// /search?q=...: trang kết quả, chạy được cả khi không có JavaScript (form GET thường).
// Hộp tìm trên đầu trang dùng /api/search để gợi ý ngay khi gõ.

export const metadata: Metadata = { title: 'Tìm kiếm', robots: { index: false, follow: true } }

function SearchForm({ q = '' }: { q?: string }) {
  return (
    <form action="/search" role="search" className="mb-10 flex max-w-2xl gap-2">
      <label htmlFor="q" className="sr-only">
        Từ khóa
      </label>
      <Input id="q" name="q" type="search" defaultValue={q} placeholder="Tìm papers, khái niệm, dự án..." className="h-11 text-base" />
      <Button type="submit" size="lg" className="h-11">
        <SearchIcon aria-hidden="true" />
        Tìm
      </Button>
    </form>
  )
}

async function Results({ searchParams }: { searchParams: PageProps<'/search'>['searchParams'] }) {
  const raw = (await searchParams).q
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? ''
  if (!q)
    return (
      <>
        <SearchForm />
        <p className="text-muted-foreground">Gõ một từ khóa, vd “transformer” hoặc “chu ky so”.</p>
      </>
    )
  const hits = await publicSearch(q, 50)
  return (
    <>
      <SearchForm q={q} />
      <section aria-labelledby="results" className="grid gap-4">
        <h2 id="results" className="text-xl">
          {hits.length ? `${hits.length} kết quả cho "${q}"` : `Không có kết quả cho "${q}"`}
        </h2>
        {hits.length > 0 && (
          <ul className="grid divide-y divide-border border-y border-border">
            {hits.map((h) => (
              <li key={`${h.collection}/${h.slug}`} className="grid gap-1 py-4">
                <span className="text-sm text-muted-foreground">{h.kind}</span>
                <Link href={entryHref(h.collection, h.slug) as Route} className="text-lg text-foreground">
                  {h.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

export default function SearchPage({ searchParams }: PageProps<'/search'>) {
  return (
    <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
      <PageHead
        crumbs={[{ label: 'Stephanos', href: '/' }]}
        title="Tìm kiếm"
        standfirst="Tìm trong mọi ghi chép công khai, gõ có dấu hay không dấu đều được."
      />

      <Suspense fallback={<SearchForm />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
