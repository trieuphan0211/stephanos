import Link from 'next/link'
import type { Route } from 'next'
import { BookOpenIcon, BriefcaseIcon, LeafIcon, UserIcon } from 'lucide-react'
import { KnowledgeGraph } from '@/components/KnowledgeGraph'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { publicCounts, publicGraph } from '@/lib/public'
import { COLLECTION_NAMES, COLLECTIONS, type CollectionName } from '@/lib/schemas/collections'
import { navFor, SECTION_LABEL, SECTIONS, type Section } from '@/lib/sections'
import { isCollectionPublic } from '@/lib/visibility'

// Trang chủ: hero (tiêu đề + đồ thị 3D của sổ tay), mục mới cập nhật dạng card, ba khu vực.
// Chỉ dùng truy vấn public (có cache): không có gì private đi qua đây.
// GĐ7 bổ sung khối "Công việc & Học thuật" và "Cuộc sống" đầy đủ.

const SECTION_META: Record<Section, { icon: typeof BriefcaseIcon; desc: string }> = {
  work: { icon: BriefcaseIcon, desc: 'Dự án, papers, thí nghiệm, khái niệm và những gì đang học.' },
  life: { icon: LeafIcon, desc: 'Mục tiêu, sách, phim, những chuyến đi và câu muốn nhớ.' },
  about: { icon: UserIcon, desc: 'Hồ sơ, các mốc thời gian và thành tích.' },
}

/** Ba con số thật ở hero (chỉ hiện collection đang công khai và có ít nhất 1 mục). */
const STATS: { c: CollectionName; label: string }[] = [
  { c: 'papers', label: 'papers đã đọc' },
  { c: 'concepts', label: 'khái niệm' },
  { c: 'experiments', label: 'thí nghiệm' },
]

export default async function HomePage() {
  const [graph, counts] = await Promise.all([publicGraph(), publicCounts()])
  const nav = navFor('public')
  const papersPublic = isCollectionPublic('papers')
  const aboutPublic = nav.about.some((i) => i.href === '/about')
  const recent = graph.slice(0, 6)
  const stats = STATS.filter((s) => isCollectionPublic(s.c) && (counts[s.c] ?? 0) > 0)
  const graphEntries = graph.map((e) => ({
    href: `/${e.collection}/${e.slug}`,
    title: e.title,
    kind: COLLECTIONS[e.collection].label,
    tags: e.tags,
  }))

  return (
    <>
      {/* Hero: tiêu đề bên trái, đồ thị tri thức xoay 3D bên phải, nền lưới chấm. */}
      <section className="relative isolate overflow-hidden border-b border-border">
        <div aria-hidden="true" className="dot-grid absolute inset-0 -z-10" />
        <div className="container-page grid min-h-[calc(100dvh-4rem)] grid-cols-1 content-center items-center gap-12 py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-20">
          <div className="grid justify-items-start gap-6">
            <Badge variant="outline" className="h-7 gap-1.5 rounded-full px-3 text-xs text-muted-foreground">
              <BookOpenIcon aria-hidden="true" />
              Sổ tay học thuật và đời sống
            </Badge>
            <h1 className="max-w-[14ch] text-display leading-[1.02]">Sổ tay nghiên cứu AI của Triệu</h1>
            <p className="max-w-[40ch] text-lead text-muted-foreground">
              Papers, thí nghiệm, khái niệm và cuộc sống, ghi lại từng ngày trên đường tới thạc sĩ AI.
            </p>
            {(papersPublic || aboutPublic) && (
              <div className="flex flex-wrap gap-3">
                {papersPublic && (
                  <Button asChild size="lg" className="h-11 px-6 text-base">
                    <Link href={'/papers' as Route}>Xem papers</Link>
                  </Button>
                )}
                {aboutPublic && (
                  <Button asChild size="lg" variant="outline" className="h-11 px-6 text-base">
                    <Link href={'/about' as Route}>Xem hồ sơ</Link>
                  </Button>
                )}
              </div>
            )}
            {stats.length > 0 && (
              <dl className="mt-2 flex flex-wrap gap-x-10 gap-y-4 border-t border-border pt-6">
                {stats.map((s) => (
                  <div key={s.c} className="grid gap-0.5">
                    <dt className="order-2 text-sm text-muted-foreground">{s.label}</dt>
                    <dd className="order-1 text-3xl font-semibold tracking-tight text-foreground tabular-nums">{counts[s.c]}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {graphEntries.length > 0 && (
            <div className="relative min-w-0">
              <div aria-hidden="true" className="brand-glow absolute -inset-10 -z-10" />
              <Card className="gap-0 py-0 shadow-2xl shadow-umbra/20">
                <KnowledgeGraph entries={graphEntries} />
              </Card>
            </div>
          )}
        </div>
      </section>

      {recent.length > 0 && (
        <section aria-labelledby="recent" className="container-page py-(--section-gap-s)">
          <div className="mb-8 grid gap-2">
            <h2 id="recent">Mới cập nhật</h2>
            <p className="text-muted-foreground">Những ghi chép vừa được thêm hoặc sửa.</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((e) => (
              <li key={`${e.collection}/${e.slug}`} className="reveal">
                <Card className="group relative h-full gap-3 transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg hover:shadow-umbra/10 hover:ring-brand/40 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
                  <CardHeader className="gap-3">
                    <Badge variant="secondary">{COLLECTIONS[e.collection].label}</Badge>
                    <CardTitle className="text-lg leading-snug font-semibold">
                      {/* after: phủ cả card để bấm ở đâu cũng mở bài. */}
                      <Link
                        href={`/${e.collection}/${e.slug}` as Route}
                        data-slot="card-link"
                        className="outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"
                      >
                        {e.title}
                      </Link>
                    </CardTitle>
                  </CardHeader>
                  {e.tags.length > 0 && (
                    <CardContent className="mt-auto flex flex-wrap gap-1.5">
                      {e.tags.slice(0, 4).map((t) => (
                        <Badge key={t} variant="outline" className="font-normal text-muted-foreground">
                          #{t}
                        </Badge>
                      ))}
                    </CardContent>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="sections" className="border-t border-border bg-card/30 py-(--section-gap-s)">
        <div className="container-page">
          <div className="mb-8 grid gap-2">
            <h2 id="sections">Ba phần của sổ tay</h2>
            <p className="text-muted-foreground">Công việc, cuộc sống và chính tôi, mỗi phần một góc.</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {SECTIONS.filter((s) => nav[s].length > 0).map((s) => {
              const Icon = SECTION_META[s].icon
              return (
                <Card key={s} className="reveal gap-4">
                  <CardHeader className="gap-3">
                    <span className="grid size-10 place-items-center rounded-lg bg-brand-soft text-brand" aria-hidden="true">
                      <Icon className="size-5" />
                    </span>
                    <CardTitle className="text-xl font-semibold">{SECTION_LABEL[s]}</CardTitle>
                    <CardDescription>{SECTION_META[s].desc}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="grid">
                      {nav[s].map((item) => {
                        const c = COLLECTION_NAMES.find((x) => `/${x}` === item.href)
                        const n = c && isCollectionPublic(c) ? counts[c] : undefined
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href as Route}
                              data-slot="section-link"
                              className="-mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2 text-sm text-foreground transition-colors hover:bg-muted"
                            >
                              <span>{item.label}</span>
                              {n !== undefined && <span className="text-xs text-muted-foreground tabular-nums">{n} mục</span>}
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
