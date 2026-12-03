import type { Metadata } from 'next'
import { PageHead } from '@/components/PageHead'
import { getProfile } from '@/lib/profile'
import { SKILL_LEVEL_LABEL } from '@/lib/schemas/profile'

export const metadata: Metadata = {
  title: 'Hồ sơ',
  description: 'Hồ sơ học thuật và nghề nghiệp của Phan Ngọc Triệu (Stephen).',
}

const range = (start: string, end?: string) => `${start} đến ${end ?? 'nay'}`

/** Một mục của hồ sơ: tiêu đề bên trái (4 cột), nội dung bên phải (8 cột), kẻ mảnh phía trên. */
function Row({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="grid grid-cols-1 gap-x-(--gap-columns) gap-y-md border-t border-rule py-lg lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
    >
      <h2 id={id} className="text-xl">
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

/** Danh sách hàng kẻ mảnh (học vấn, kinh nghiệm...). */
const rows = 'grid [&>li]:border-b [&>li]:border-rule [&>li]:py-sm [&>li:first-child]:pt-0'

export default async function AboutPage() {
  const p = await getProfile()
  if (!p) {
    return (
      <div className="container-page pt-2xl pb-(--section-gap-s)">
        <PageHead title="Hồ sơ" standfirst="Chưa có hồ sơ." />
      </div>
    )
  }

  const nowItems = [
    ['Đang học', p.now.learning],
    ['Đang đọc', p.now.reading],
    ['Đang làm', p.now.building],
  ] as const

  return (
    <div className="container-page pt-2xl pb-(--section-gap-s)">
      <article>
        <PageHead
          crumbs={[{ label: 'Stephanos', href: '/' }]}
          title={p.name}
          standfirst={p.headline ? `${p.englishName}: ${p.headline}` : p.englishName}
        />

        {(p.bio || p.cvUrl) && (
          <div className="mb-2xl grid justify-items-start gap-lg">
            {p.bio && <p className="max-w-prose">{p.bio}</p>}
            {p.cvUrl && (
              <a href={p.cvUrl} download className="btn">
                Tải CV (PDF)
              </a>
            )}
          </div>
        )}

        {nowItems.some(([, items]) => items.length > 0) && (
          <Row id="now" title="Bây giờ">
            <dl className="meta">
              {nowItems
                .filter(([, items]) => items.length > 0)
                .map(([label, items]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{items.join(', ')}</dd>
                  </div>
                ))}
            </dl>
            {p.now.updated && (
              <p className="mt-sm text-sm text-muted-foreground">
                Cập nhật <time dateTime={p.now.updated}>{p.now.updated}</time>
              </p>
            )}
          </Row>
        )}

        {p.researchInterests.length > 0 && (
          <Row id="interests" title="Hướng nghiên cứu">
            <ul className={rows}>
              {p.researchInterests.map((x) => (
                <li key={x} className="text-ink">
                  {x}
                </li>
              ))}
            </ul>
          </Row>
        )}

        {p.education.length > 0 && (
          <Row id="education" title="Học vấn">
            <ul className={rows}>
              {p.education.map((e) => (
                <li key={`${e.school}-${e.start}`} className="grid gap-2xs">
                  <span className="text-ink">
                    <strong>{e.degree}</strong>, {e.school}
                  </span>
                  <span className="face-label tabular text-sm text-muted-foreground">{range(e.start, e.end)}</span>
                  {e.note && <span>{e.note}</span>}
                </li>
              ))}
            </ul>
          </Row>
        )}

        {p.experience.length > 0 && (
          <Row id="experience" title="Kinh nghiệm">
            <ul className={rows}>
              {p.experience.map((e) => (
                <li key={`${e.org}-${e.start}`} className="grid gap-2xs">
                  <span className="text-ink">
                    <strong>{e.role}</strong>, {e.org}
                  </span>
                  <span className="face-label tabular text-sm text-muted-foreground">{range(e.start, e.end)}</span>
                  {e.description && <span>{e.description}</span>}
                </li>
              ))}
            </ul>
          </Row>
        )}

        {p.publications.length > 0 && (
          <Row id="publications" title="Công bố">
            <ol className={rows}>
              {p.publications.map((pub) => (
                <li key={pub.title}>
                  {pub.authors.join(', ')}. {pub.url ? <a href={pub.url}>{pub.title}</a> : pub.title}.{' '}
                  {pub.venue && <em>{pub.venue}</em>} {pub.year}.
                </li>
              ))}
            </ol>
          </Row>
        )}

        {p.skills.length > 0 && (
          <Row id="skills" title="Kỹ năng">
            <dl className="meta">
              {p.skills.map((s) => (
                <div key={s.name}>
                  <dt>{s.name}</dt>
                  <dd>{SKILL_LEVEL_LABEL[s.level]}</dd>
                </div>
              ))}
            </dl>
          </Row>
        )}

        {(p.goals.short.length > 0 || p.goals.long.length > 0) && (
          <Row id="goals" title="Mục tiêu">
            <div className="grid gap-lg sm:grid-cols-2 sm:gap-x-(--gap-columns)">
              {(
                [
                  ['Ngắn hạn', p.goals.short],
                  ['Dài hạn', p.goals.long],
                ] as const
              )
                .filter(([, gs]) => gs.length > 0)
                .map(([label, gs]) => (
                  <div key={label}>
                    <h3 className="mb-xs">{label}</h3>
                    <ul className={rows}>
                      {gs.map((g) => (
                        <li key={g}>{g}</li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          </Row>
        )}

        {p.socials.length > 0 && (
          <Row id="socials" title="Liên hệ">
            <ul className="face-label flex flex-wrap gap-x-lg gap-y-xs">
              {p.socials.map((s) => (
                <li key={s.url}>
                  <a href={s.url} rel="me noopener" className="text-ink">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </Row>
        )}
      </article>
    </div>
  )
}
