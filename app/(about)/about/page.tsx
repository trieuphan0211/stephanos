import type { Metadata, Route } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DownloadIcon, MapPinIcon } from 'lucide-react'
import { Badge } from '@/components/Badge'
import { ContactLinks } from '@/components/ContactLinks'
import { PageHead } from '@/components/PageHead'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { encodeContact } from '@/lib/contact'
import { labelOf } from '@/lib/display'
import { entryHref } from '@/lib/entry-href'
import { isPageShown } from '@/lib/pages'
import { getProfile } from '@/lib/profile'
import { SKILL_LEVEL_LABEL, type Profile } from '@/lib/schemas/profile'
import { getVisible, isCollectionPublic } from '@/lib/visibility'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'About',
  description: 'The portfolio of Phan Ngoc Trieu (Stephen): selected projects, experience, skills and education.',
}

const range = (start: string, end?: string) => `${start} to ${end ?? 'present'}`
const yearRange = (start?: string, end?: string) => {
  if (!start) return undefined
  const a = start.slice(0, 4)
  if (!end) return `${a} to present`
  const b = end.slice(0, 4)
  return a === b ? a : `${a} to ${b}`
}

// Mức kỹ năng từ cao xuống thấp: mỗi mức một hàng chip.
const LEVELS: Profile['skills'][number]['level'][] = ['expert', 'advanced', 'intermediate', 'basic']

/** Một phần của trang: tiêu đề h2 bên trái (màn hình lớn), nội dung bên phải. */
function Block({ id, title, action, children }: { id: string; title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-6 border-t border-border pt-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-10">
      <div className="grid content-start justify-items-start gap-4">
        <h2 id={id} className="text-2xl">
          {title}
        </h2>
        {action}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

/** Dòng thời gian dọc: vạch mảnh bên trái, chấm ngọc ở mỗi mốc. */
function Timeline({ items }: { items: { key: string; title: React.ReactNode; when: string; note?: string }[] }) {
  return (
    <ol className="grid gap-8 border-l border-border pl-6">
      {items.map((i) => (
        <li key={i.key} className="relative grid gap-1.5">
          <span aria-hidden="true" className="absolute top-2 -left-[calc(1.5rem+4.5px)] size-2 rounded-full bg-brand ring-4 ring-background" />
          <span className="text-lg text-foreground">{i.title}</span>
          <span className="text-sm text-muted-foreground tabular-nums">{i.when}</span>
          {i.note && <p className="max-w-prose leading-relaxed text-foreground-2">{i.note}</p>}
        </li>
      ))}
    </ol>
  )
}

const list = 'grid divide-y divide-border [&>li]:py-2.5 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0'

export default async function AboutPage() {
  if (!(await isPageShown('about'))) notFound()
  const [p, projects, achievements] = await Promise.all([
    getProfile(),
    isCollectionPublic('projects') ? getVisible('projects', 'public') : [],
    isCollectionPublic('achievements') ? getVisible('achievements', 'public') : [],
  ])
  if (!p) {
    return (
      <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
        <PageHead title="About" standfirst="No profile yet." />
      </div>
    )
  }

  // Dự án nổi bật: đang làm trước, rồi mới nhất; tối đa 6.
  const selected = [...projects]
    .sort(
      (a, b) =>
        Number(b.data.status === 'doing') - Number(a.data.status === 'doing') || (b.data.startDate ?? '').localeCompare(a.data.startDate ?? ''),
    )
    .slice(0, 6)
  const nowItems = (
    [
      ['Learning', p.now.learning],
      ['Reading', p.now.reading],
      ['Building', p.now.building],
    ] as const
  ).filter(([, items]) => items.length > 0)
  const goals = (
    [
      ['Short term', p.goals.short],
      ['Long term', p.goals.long],
    ] as const
  ).filter(([, gs]) => gs.length > 0)
  const skillRows = LEVELS.map((lv) => [lv, p.skills.filter((s) => s.level === lv)] as const).filter(([, ss]) => ss.length > 0)

  return (
    <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
      <article className="grid gap-14">
        {/* Hero: ảnh đại diện + tên, vai trò, giới thiệu, liên kết. */}
        <header className="grid items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-12">
          {p.avatar && (
            <div className="relative justify-self-start">
              <div aria-hidden="true" className="brand-glow absolute -inset-10 -z-10 hidden md:block" />
              <Image
                src={p.avatar}
                alt={`Portrait of ${p.name}`}
                width={288}
                height={288}
                priority
                className="size-36 rounded-3xl object-cover ring-1 ring-border sm:size-48 lg:size-72"
              />
            </div>
          )}
          <div className="grid min-w-0 content-start justify-items-start gap-5">
            <div className="grid gap-3">
              <h1 className="max-w-[16ch] leading-[1.02] [overflow-wrap:break-word]">{p.name}</h1>
              {p.headline && <p className="max-w-2xl text-xl leading-snug text-foreground">{p.headline}</p>}
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
                {p.englishName && p.englishName !== p.name && <p>Also known as {p.englishName}</p>}
                {p.location && (
                  <p className="flex items-center gap-2">
                    <MapPinIcon aria-hidden="true" className="size-4" />
                    {p.location}
                  </p>
                )}
              </div>
            </div>
            {p.bio && <p className="max-w-prose text-lg leading-relaxed text-foreground-2">{p.bio}</p>}
            {(p.email || p.phone) && <ContactLinks email={encodeContact(p.email)} phone={encodeContact(p.phone)} />}
            {(p.cvUrl || p.socials.length > 0) && (
              <div className="flex flex-wrap gap-3">
                {p.cvUrl && (
                  <Button asChild size="lg" className="h-11 px-5 text-base">
                    <a href={p.cvUrl} download>
                      <DownloadIcon aria-hidden="true" />
                      Download CV (PDF)
                    </a>
                  </Button>
                )}
                {p.socials.map((s, i) => (
                  <Button key={s.url} asChild size="lg" variant={i === 0 && !p.cvUrl ? 'default' : 'outline'} className="h-11 px-5 text-base">
                    <a href={s.url} rel="me noopener">
                      {s.label}
                    </a>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </header>

        {selected.length > 0 && (
          <Block
            id="work"
            title="Selected work"
            action={
              projects.length > selected.length && (
                <Button asChild variant="outline">
                  <Link href={'/projects' as Route}>All {projects.length} projects</Link>
                </Button>
              )
            }
          >
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {selected.map((e) => (
                <li key={e.id} className="min-w-0">
                  <Link
                    href={entryHref('projects', e.slug) as Route}
                    className="group grid h-full content-start gap-3 rounded-xl border border-border bg-card p-5 transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <Badge>{labelOf(e.data.status)}</Badge>
                      <span className="text-sm text-muted-foreground tabular-nums">{yearRange(e.data.startDate, e.data.endDate)}</span>
                    </div>
                    <h3 className="text-lg font-semibold tracking-normal text-foreground group-hover:underline">{e.title}</h3>
                    {e.data.tech.length > 0 && (
                      <ul className="flex flex-wrap gap-1.5" aria-label="Tech">
                        {e.data.tech.slice(0, 5).map((t) => (
                          <li key={t} className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                            {t}
                          </li>
                        ))}
                      </ul>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </Block>
        )}

        {p.experience.length > 0 && (
          <Block id="experience" title="Experience">
            <Timeline
              items={p.experience.map((e) => ({
                key: `${e.org}-${e.start}`,
                title: (
                  <>
                    <strong className="font-semibold">{e.role}</strong>, {e.org}
                  </>
                ),
                when: range(e.start, e.end),
                note: e.description,
              }))}
            />
          </Block>
        )}

        {skillRows.length > 0 && (
          <Block id="skills" title="Skills">
            <div className="grid gap-6">
              {skillRows.map(([lv, ss]) => (
                <div key={lv} className="grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-baseline">
                  <h3 className="text-sm font-medium tracking-normal text-muted-foreground">{SKILL_LEVEL_LABEL[lv]}</h3>
                  <ul className="flex flex-wrap gap-2">
                    {ss.map((s) => (
                      <li
                        key={s.name}
                        className={cn(
                          'rounded-lg border px-3 py-1.5 text-sm',
                          lv === 'expert' || lv === 'advanced' ? 'border-border-strong text-foreground' : 'border-border text-foreground-2',
                        )}
                      >
                        {s.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Block>
        )}

        {p.researchInterests.length > 0 && (
          <Block id="interests" title="Research interests">
            <ul className="flex flex-wrap gap-2">
              {p.researchInterests.map((x) => (
                <li key={x} className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground">
                  {x}
                </li>
              ))}
            </ul>
          </Block>
        )}

        {(p.education.length > 0 || achievements.length > 0) && (
          <Block id="education" title="Education">
            <div className="grid gap-10 lg:grid-cols-2">
              {p.education.length > 0 && (
                <Timeline
                  items={p.education.map((e) => ({
                    key: `${e.school}-${e.start}`,
                    title: <strong className="font-semibold">{e.degree}</strong>,
                    when: `${e.school}, ${range(e.start, e.end)}`,
                    note: e.note,
                  }))}
                />
              )}
              {achievements.length > 0 && (
                <div className="grid content-start gap-3">
                  <h3 className="text-sm font-medium tracking-normal text-muted-foreground">Certificates and awards</h3>
                  <ul className={list}>
                    {achievements.map((a) => (
                      <li key={a.id} className="flex items-baseline justify-between gap-4">
                        <span className="text-foreground">
                          {a.title}
                          {a.data.issuer && <span className="text-muted-foreground">, {a.data.issuer}</span>}
                        </span>
                        {a.date && <span className="text-sm text-muted-foreground tabular-nums">{a.date.slice(0, 4)}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Block>
        )}

        {p.publications.length > 0 && (
          <Block id="publications" title="Publications">
            <ol className={list}>
              {p.publications.map((pub) => (
                <li key={pub.title}>
                  {pub.authors.join(', ')}. {pub.url ? <a href={pub.url}>{pub.title}</a> : pub.title}. {pub.venue && <em>{pub.venue}</em>} {pub.year}.
                </li>
              ))}
            </ol>
          </Block>
        )}

        {(nowItems.length > 0 || goals.length > 0) && (
          <Block id="now" title="Now and next">
            <div className="grid gap-4 md:grid-cols-2">
              {nowItems.length > 0 && (
                <Card className="gap-4">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold">Now</CardTitle>
                    {p.now.updated && (
                      <CardDescription>
                        Updated <time dateTime={p.now.updated}>{p.now.updated}</time>
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <dl className="meta">
                      {nowItems.map(([label, items]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{items.join(', ')}</dd>
                        </div>
                      ))}
                    </dl>
                  </CardContent>
                </Card>
              )}
              {goals.length > 0 && (
                <Card className="gap-4">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold">Goals</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-5">
                    {goals.map(([label, gs]) => (
                      <div key={label} className="grid gap-2">
                        <h3 className="text-sm font-medium tracking-normal text-muted-foreground">{label}</h3>
                        <ul className={list}>
                          {gs.map((g) => (
                            <li key={g} className="text-foreground">
                              {g}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
          </Block>
        )}
      </article>
    </div>
  )
}
