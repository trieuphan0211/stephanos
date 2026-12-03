import Link from 'next/link'
import type { Route } from 'next'
import { KnowledgeGraph } from '@/components/KnowledgeGraph'
import { publicCounts, publicGraph, publicRecent } from '@/lib/public'
import { COLLECTION_NAMES, COLLECTIONS } from '@/lib/schemas/collections'
import { navFor, SECTION_LABEL, SECTIONS } from '@/lib/sections'
import { isCollectionPublic } from '@/lib/visibility'

// Trang chủ: hero với đồ thị 3D của chính sổ tay, mục mới cập nhật, ba khu vực.
// GĐ7 bổ sung khối "Công việc & Học thuật" và "Cuộc sống" đầy đủ.
// Chỉ dùng truy vấn public (có cache): không có gì private đi qua đây.

export default async function HomePage() {
  const [recent, counts, graph] = await Promise.all([publicRecent(6), publicCounts(), publicGraph()])
  const nav = navFor('public')
  const papersPublic = isCollectionPublic('papers')
  const aboutPublic = nav.about.some((i) => i.href === '/about')
  const graphEntries = graph.map((e) => ({
    href: `/${e.collection}/${e.slug}`,
    title: e.title,
    kind: COLLECTIONS[e.collection].label,
    tags: e.tags,
  }))

  return (
    <>
      {/* Hero kiểu Stage: tiêu đề bên trái, đồ thị tri thức xoay 3D bên phải. */}
      <section className="container-page grid min-h-[calc(100dvh-64px)] grid-cols-1 content-center items-center gap-x-(--gap-columns) gap-y-xl py-2xl lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="settle grid justify-items-start gap-lg">
          <h1>Sổ tay nghiên cứu AI của Triệu</h1>
          <p className="standfirst max-w-[34ch]">Papers, thí nghiệm, khái niệm và cuộc sống, ghi lại từng ngày.</p>
          {(papersPublic || aboutPublic) && (
            <div className="flex flex-wrap gap-sm">
              {papersPublic && (
                <Link href={'/papers' as Route} className="btn">
                  Xem papers
                </Link>
              )}
              {aboutPublic && (
                <Link href={'/about' as Route} className="btn btn-quiet">
                  Xem hồ sơ
                </Link>
              )}
            </div>
          )}
        </div>
        {graphEntries.length > 0 && <KnowledgeGraph entries={graphEntries} />}
      </section>

      {recent.length > 0 && (
        <section aria-labelledby="recent" className="border-t border-rule py-(--section-gap-s)">
          <div className="container-page grid grid-cols-1 gap-x-(--gap-columns) gap-y-xl lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <h2 id="recent">Mới cập nhật</h2>
            <ol className="-mx-md min-w-0 border-t border-rule-2">
              {recent.map((e) => (
                <li
                  key={`${e.collection}/${e.slug}`}
                  className="relative grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-lg gap-y-2xs border-b border-rule px-md py-md transition-colors duration-(--dur-short) ease-out has-[a:hover]:bg-paper-2 has-[a:focus-visible]:bg-paper-2 sm:grid-cols-[8rem_minmax(0,1fr)_auto]"
                >
                  <span className="text-sm text-muted">{COLLECTIONS[e.collection].label}</span>
                  <Link
                    href={`/${e.collection}/${e.slug}` as Route}
                    className="col-span-full row-start-2 text-title leading-[1.2] font-medium text-ink no-underline after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus focus-visible:after:outline-solid sm:col-span-1 sm:col-start-2 sm:row-start-1"
                  >
                    {e.title}
                  </Link>
                  {e.date ? (
                    <time dateTime={e.date} className="tabular col-start-2 row-start-1 text-sm text-muted sm:col-start-3">
                      {e.date}
                    </time>
                  ) : (
                    <span aria-hidden="true" />
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Ba phần của sổ tay: mỗi khu vực một hàng trên mặt nổi paper-2. */}
      <section aria-labelledby="sections" className="bg-paper-2 py-(--section-gap-s)">
        <div className="container-page">
          <h2 id="sections" className="mb-2xl">
            Ba phần của sổ tay
          </h2>
          <div className="border-t border-rule-2">
            {SECTIONS.filter((s) => nav[s].length > 0).map((s) => (
              <div
                key={s}
                className="grid grid-cols-1 gap-x-(--gap-columns) gap-y-md border-b border-rule-2 py-xl lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
              >
                <h3 className="face-display text-display-s">{SECTION_LABEL[s]}</h3>
                <ul className="grid grid-cols-1">
                  {nav[s].map((item) => {
                    const c = COLLECTION_NAMES.find((n) => `/${n}` === item.href)
                    const n = c && isCollectionPublic(c) ? counts[c] : undefined
                    return (
                      <li key={item.href} className="flex items-baseline justify-between gap-md border-b border-rule">
                        <Link href={item.href as Route} className="no-underline-link block py-sm text-lead whitespace-nowrap text-ink">
                          {item.label}
                        </Link>
                        {n !== undefined && <span className="tabular text-sm text-muted">{n} mục</span>}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
