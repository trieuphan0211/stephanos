import type { Metadata } from 'next'
import { getProfile } from '@/lib/profile'
import { SKILL_LEVEL_LABEL } from '@/lib/schemas/profile'

export const metadata: Metadata = {
  title: 'Hồ sơ',
  description: 'Hồ sơ học thuật và nghề nghiệp của Phan Ngọc Triệu (Stephen).',
}

const range = (start: string, end?: string) => `${start} – ${end ?? 'nay'}`

export default async function AboutPage() {
  const p = await getProfile()
  if (!p) {
    return <p>Chưa có hồ sơ. Chạy <code>npm run db:seed</code>.</p>
  }

  const nowItems = [
    ['Đang học', p.now.learning],
    ['Đang đọc', p.now.reading],
    ['Đang làm', p.now.building],
  ] as const

  return (
    <article>
      <header>
        <h1>
          {p.name} <span className="muted">({p.englishName})</span>
        </h1>
        {p.headline && <p>{p.headline}</p>}
        {p.cvUrl && (
          <p>
            <a href={p.cvUrl} download>
              Tải CV (PDF)
            </a>
          </p>
        )}
      </header>

      {p.bio && <p>{p.bio}</p>}

      {nowItems.some(([, items]) => items.length > 0) && (
        <section aria-labelledby="now">
          <h2 id="now">Now</h2>
          <dl>
            {nowItems
              .filter(([, items]) => items.length > 0)
              .map(([label, items]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{items.join(' · ')}</dd>
                </div>
              ))}
          </dl>
          {p.now.updated && <p className="muted">Cập nhật {p.now.updated}</p>}
        </section>
      )}

      {p.researchInterests.length > 0 && (
        <section aria-labelledby="interests">
          <h2 id="interests">Hướng nghiên cứu quan tâm</h2>
          <ul>
            {p.researchInterests.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
      )}

      {p.education.length > 0 && (
        <section aria-labelledby="education">
          <h2 id="education">Học vấn</h2>
          <ul>
            {p.education.map((e) => (
              <li key={`${e.school}-${e.start}`}>
                <strong>{e.degree}</strong>, {e.school} <span className="muted">({range(e.start, e.end)})</span>
                {e.note && <div>{e.note}</div>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {p.experience.length > 0 && (
        <section aria-labelledby="experience">
          <h2 id="experience">Kinh nghiệm</h2>
          <ul>
            {p.experience.map((e) => (
              <li key={`${e.org}-${e.start}`}>
                <strong>{e.role}</strong>, {e.org} <span className="muted">({range(e.start, e.end)})</span>
                {e.description && <div>{e.description}</div>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {p.publications.length > 0 && (
        <section aria-labelledby="publications">
          <h2 id="publications">Công bố</h2>
          <ol>
            {p.publications.map((pub) => (
              <li key={pub.title}>
                {pub.authors.join(', ')}. {pub.url ? <a href={pub.url}>{pub.title}</a> : pub.title}.{' '}
                {pub.venue && <em>{pub.venue}</em>} {pub.year}.
              </li>
            ))}
          </ol>
        </section>
      )}

      {p.skills.length > 0 && (
        <section aria-labelledby="skills">
          <h2 id="skills">Kỹ năng</h2>
          <ul>
            {p.skills.map((s) => (
              <li key={s.name}>
                {s.name}: <span className="muted">{SKILL_LEVEL_LABEL[s.level]}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(p.goals.short.length > 0 || p.goals.long.length > 0) && (
        <section aria-labelledby="goals">
          <h2 id="goals">Mục tiêu</h2>
          {p.goals.short.length > 0 && (
            <>
              <h3>Ngắn hạn</h3>
              <ul>
                {p.goals.short.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </>
          )}
          {p.goals.long.length > 0 && (
            <>
              <h3>Dài hạn</h3>
              <ul>
                {p.goals.long.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {p.socials.length > 0 && (
        <section aria-labelledby="socials">
          <h2 id="socials">Liên hệ</h2>
          <ul>
            {p.socials.map((s) => (
              <li key={s.url}>
                <a href={s.url} rel="me noopener">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}
