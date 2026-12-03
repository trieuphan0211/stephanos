import Link from 'next/link'
import type { Route } from 'next'
import { Laurel } from '@/components/Laurel'
import { publicCounts, publicRecent } from '@/lib/public'
import { COLLECTION_NAMES, COLLECTIONS } from '@/lib/schemas/collections'
import { navFor, SECTION_LABEL, SECTIONS } from '@/lib/sections'
import { isCollectionPublic } from '@/lib/visibility'

// Trang chủ (GĐ5: phần mở đầu + mục lục). GĐ7 bổ sung khối "Công việc & Học thuật" và "Cuộc sống" đầy đủ.
// Chỉ dùng truy vấn public (có cache): không có gì private đi qua đây.

export default async function HomePage() {
  const [recent, counts] = await Promise.all([publicRecent(6), publicCounts()])
  const nav = navFor('public')
  const papersPublic = isCollectionPublic('papers')
  const aboutPublic = nav.about.some((i) => i.href === '/about')

  return (
    <>
      {/* Hero kiểu Index: tên sổ tay bên trái, chính mục lục mới cập nhật là hình ảnh bên phải. */}
      <section className="container-page grid min-h-[calc(100dvh-76px)] grid-cols-1 content-center gap-x-3xl gap-y-xl py-2xl lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
        <div className="grid justify-items-start gap-lg">
          <Laurel size={112} title="Vòng nguyệt quế, logo của Stephanos" className="text-accent" />
          <h1 className="text-hero leading-[0.9]">Stephanos</h1>
          <p className="standfirst max-w-[30ch]">Sổ tay học thuật và đời sống của Phan Ngọc Triệu.</p>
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

        {recent.length > 0 && (
          <div className="min-w-0">
            <h2 className="max-w-none border-t-4 border-ink pt-md text-2xl lg:text-3xl">Mới cập nhật</h2>
            <ol className="mt-sm border-t border-rule-2">
              {recent.map((e) => (
                <li
                  key={`${e.collection}/${e.slug}`}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-lg gap-y-2xs border-b border-rule py-md sm:grid-cols-[8rem_minmax(0,1fr)_auto] lg:py-lg"
                >
                  <span className="face-label text-sm text-muted">{COLLECTIONS[e.collection].label}</span>
                  <Link
                    href={`/${e.collection}/${e.slug}` as Route}
                    className="face-condensed no-underline-link col-span-full row-start-2 text-title leading-[1.1] lg:text-2xl text-ink sm:col-span-1 sm:col-start-2 sm:row-start-1"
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
        )}
      </section>

      {/* Ba phần của sổ tay: mỗi khu vực một hàng, tên khu vực lớn bên trái, các mục bên phải. */}
      <section aria-labelledby="sections" className="border-t border-rule-2 bg-paper-2 py-(--section-gap-s)">
        <div className="container-page">
          <h2 id="sections" className="mb-2xl">
            Ba phần của sổ tay
          </h2>
          <div className="border-t-4 border-ink">
            {SECTIONS.filter((s) => nav[s].length > 0).map((s) => (
              <div
                key={s}
                className="grid grid-cols-1 gap-x-(--gap-columns) gap-y-md border-b border-rule-2 py-xl lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
              >
                <h3 className="text-display-s">{SECTION_LABEL[s]}</h3>
                <ul className="grid grid-cols-1">
                  {nav[s].map((item) => {
                    const c = COLLECTION_NAMES.find((n) => `/${n}` === item.href)
                    const n = c && isCollectionPublic(c) ? counts[c] : undefined
                    return (
                      <li key={item.href} className="flex items-baseline justify-between gap-md border-b border-rule">
                        <Link href={item.href as Route} className="no-underline-link block py-sm text-lead whitespace-nowrap text-ink">
                          {item.label}
                        </Link>
                        {n !== undefined && <span className="face-label tabular text-sm text-muted">{n} mục</span>}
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
