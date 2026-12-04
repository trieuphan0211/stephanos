import Link from 'next/link'
import type { Route } from 'next'
import { BriefcaseIcon, LeafIcon, UserIcon } from 'lucide-react'
import { KnowledgeGraph } from '@/components/KnowledgeGraph'
import { ProgressBar } from '@/components/ProgressBar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { EntrySummary } from '@/lib/entries/types'
import { booksNow, currentGoals, goalProgress } from '@/lib/overview'
import { publicCounts, publicGraph, publicNav } from '@/lib/public'
import { getRoadmap, sumProgress } from '@/lib/roadmap'
import { COLLECTION_NAMES, COLLECTIONS, type CollectionName } from '@/lib/schemas/collections'
import { SECTION_LABEL, SECTIONS, type Section } from '@/lib/sections'
import { getVisible, isCollectionPublic } from '@/lib/visibility'
import { entryHref } from '@/lib/entry-href'

// Trang chủ: hero (tiêu đề + đồ thị 3D của sổ tay), mục mới cập nhật dạng card, ba khu vực.
// Chỉ dùng truy vấn public (có cache): không có gì private đi qua đây.
// Khối "Đang diễn ra": việc đang làm (dự án, paper, thí nghiệm, blog, roadmap) và cuộc sống
// (mục tiêu năm, sách, chuyến đi). Dòng nào không có dữ liệu thật thì không hiện.

const SECTION_META: Record<Section, { icon: typeof BriefcaseIcon; desc: string }> = {
  work: {
    icon: BriefcaseIcon,
    desc: 'Projects, papers, experiments, concepts and what I am learning.',
  },
  life: {
    icon: LeafIcon,
    desc: 'Goals, books, films, trips and lines worth remembering.',
  },
  about: { icon: UserIcon, desc: 'Profile, milestones and achievements.' },
}

/** Ba con số thật ở hero (chỉ hiện collection đang công khai và có ít nhất 1 mục). */
const STATS: { c: CollectionName; label: string }[] = [
  { c: 'papers', label: 'papers' }, // đếm mọi paper công khai, kể cả chưa đọc
  { c: 'concepts', label: 'concepts' },
  { c: 'experiments', label: 'experiments' },
]

type NowRow = { label: string; content: React.ReactNode }

/** Danh sách link tới entry, cách nhau bằng dòng mới (không nối bằng dấu chấm giữa). */
function EntryLinks({ items }: { items: Pick<EntrySummary, 'collection' | 'slug' | 'title'>[] }) {
  return (
    <ul className="grid">
      {items.map((e) => (
        <li key={e.slug}>
          <Link href={entryHref(e.collection, e.slug) as Route} className="inline-block py-1 text-foreground">
            {e.title}
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Một cột của khối "Đang diễn ra": bảng nhãn → nội dung. */
function NowCard({ id, title, href, more, rows }: { id: string; title: string; href: string; more: string; rows: NowRow[] }) {
  return (
    <Card className="reveal gap-5" role="region" aria-labelledby={id}>
      <CardHeader className="flex flex-wrap items-baseline justify-between gap-2">
        <CardTitle id={id} className="text-xl font-semibold">
          {title}
        </CardTitle>
        <Link href={href as Route} className="inline-block py-1 text-sm text-foreground">
          {more}
        </Link>
      </CardHeader>
      <CardContent>
        <dl className="meta">
          {rows.map((r) => (
            <div key={r.label}>
              <dt>{r.label}</dt>
              <dd>{r.content}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}

export default async function HomePage() {
  const pub = isCollectionPublic
  const [graph, counts, projects, papers, experiments, blog, goals, books, travel, roadmap] = await Promise.all([
    publicGraph(),
    publicCounts(),
    pub('projects') ? getVisible('projects', 'public') : [],
    pub('papers') ? getVisible('papers', 'public') : [],
    pub('experiments') ? getVisible('experiments', 'public') : [],
    pub('blog') ? getVisible('blog', 'public') : [],
    pub('goals') ? getVisible('goals', 'public') : [],
    pub('books') ? getVisible('books', 'public') : [],
    pub('travel') ? getVisible('travel', 'public') : [],
    getRoadmap(),
  ])
  const nav = await publicNav()
  const roadmapPublic = nav.work.some((i) => i.href === '/roadmap')
  const lifePublic = nav.life.some((i) => i.href === '/life')

  // Cột Công việc & Học thuật.
  const work: NowRow[] = []
  const doing = projects.filter((p) => p.data.status === 'doing').slice(0, 3)
  if (doing.length)
    work.push({
      label: 'Current project',
      content: <EntryLinks items={doing} />,
    })
  const reading = papers.filter((p) => p.data.status === 'reading').slice(0, 3)
  if (reading.length)
    work.push({
      label: 'Reading now',
      content: <EntryLinks items={reading} />,
    })
  if (experiments[0])
    work.push({
      label: 'Latest experiment',
      content: <EntryLinks items={[experiments[0]]} />,
    })
  const post = blog.find((b) => b.data.kind === 'post')
  if (post)
    work.push({
      label: 'Latest post',
      content: <EntryLinks items={[post]} />,
    })
  const rp = sumProgress(roadmap)
  if (roadmapPublic && rp.total > 0) {
    work.push({
      label: 'Roadmap',
      content: (
        <Link
          href={'/roadmap' as Route}
          className="inline-flex py-1 no-underline"
          aria-label={`Roadmap: ${rp.percent}% complete, ${rp.done} of ${rp.total} items`}
        >
          <ProgressBar value={rp.percent} label="Roadmap progress" />
        </Link>
      ),
    })
  }

  // Cột Cuộc sống.
  const life: NowRow[] = []
  const g = currentGoals(goals)
  // Trang chủ chỉ TÓM TẮT (một dòng mỗi mục, không thanh tiến độ): chi tiết nằm ở /life, /goals, /books.
  if (g.goals.length) {
    life.push({
      label: `Goals ${g.year}`,
      content: (
        <ul className="grid">
          {g.goals.slice(0, 3).map((x) => {
            const p = goalProgress(x)
            return (
              <li key={x.slug} className="flex flex-wrap items-baseline gap-x-3">
                <Link href={`/goals/${x.slug}` as Route} className="inline-block py-1 text-foreground">
                  {x.title}
                </Link>
                {p !== null && <span className="text-sm text-muted-foreground tabular-nums">{p}%</span>}
              </li>
            )
          })}
        </ul>
      ),
    })
  }
  const b = booksNow(books, 3)
  if (b.items.length)
    life.push({
      label: 'Books',
      content: (
        <Link href={'/books' as Route} className="inline-block py-1 text-foreground">
          {b.items.length} {b.items.length === 1 ? 'book' : 'books'}, {b.label.toLowerCase()}
        </Link>
      ),
    })
  if (travel[0])
    life.push({
      label: 'Latest trip',
      content: <EntryLinks items={[travel[0]]} />,
    })
  const papersPublic = isCollectionPublic('papers')
  const aboutPublic = nav.about.some((i) => i.href === '/about')
  const recent = graph.slice(0, 6)
  const stats = STATS.filter((s) => isCollectionPublic(s.c) && (counts[s.c] ?? 0) > 0)
  const graphEntries = graph.map((e) => ({
    href: entryHref(e.collection, e.slug),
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
            <h1 className="max-w-[14ch] text-display leading-[1.02]">Trieu’s AI research notebook</h1>
            <p className="max-w-[40ch] text-lead text-muted-foreground">
              Papers, experiments, concepts and life, written down day by day on the way to a master’s in AI.
            </p>
            {(papersPublic || aboutPublic) && (
              <div className="flex flex-wrap gap-3">
                {papersPublic && (
                  <Button asChild size="lg" className="h-11 px-6 text-base">
                    <Link href={'/papers' as Route}>Browse papers</Link>
                  </Button>
                )}
                {aboutPublic && (
                  <Button asChild size="lg" variant="outline" className="h-11 px-6 text-base">
                    <Link href={'/about' as Route}>View profile</Link>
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

      {(work.length > 0 || life.length > 0) && (
        <section aria-labelledby="now" className="container-page py-(--section-gap-s)">
          <div className="mb-8 grid gap-2">
            <h2 id="now">Right now</h2>
            <p className="text-muted-foreground">What I am building, reading and working toward.</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {work.length > 0 && (
              <NowCard
                id="now-work"
                title={SECTION_LABEL.work}
                href={roadmapPublic ? '/roadmap' : '/projects'}
                more={roadmapPublic ? 'See the roadmap' : 'All projects'}
                rows={work}
              />
            )}
            {life.length > 0 && (
              <NowCard
                id="now-life"
                title={SECTION_LABEL.life}
                href={lifePublic ? '/life' : '/goals'}
                more={lifePublic ? 'See the overview' : 'All goals'}
                rows={life}
              />
            )}
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section aria-labelledby="recent" className={`py-(--section-gap-s) ${work.length || life.length ? 'border-t border-border' : ''}`}>
          {/* Có khối "Đang diễn ra" phía trên thì kẻ một đường chia, để hai phần không dính vào nhau. */}
          <div className="container-page">
            <div className="mb-8 grid gap-2">
              <h2 id="recent">Recently updated</h2>
              <p className="text-muted-foreground">Notes that were just added or edited.</p>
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
                          href={entryHref(e.collection, e.slug) as Route}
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
          </div>
        </section>
      )}

      <section aria-labelledby="sections" className="border-t border-border bg-card/30 py-(--section-gap-s)">
        <div className="container-page">
          <div className="mb-8 grid gap-2">
            <h2 id="sections">Three parts of the notebook</h2>
            <p className="text-muted-foreground">Work, life and me, one corner each.</p>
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
                              {n !== undefined && <span className="text-xs text-muted-foreground tabular-nums">{n} items</span>}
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
