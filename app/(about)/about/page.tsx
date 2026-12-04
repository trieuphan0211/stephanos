import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DownloadIcon } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { isPageShown } from '@/lib/pages'
import { getProfile } from '@/lib/profile'
import { SKILL_LEVEL_LABEL } from '@/lib/schemas/profile'

export const metadata: Metadata = {
  title: 'About',
  description: 'The academic and professional profile of Phan Ngoc Trieu (Stephen).',
}

const range = (start: string, end?: string) => `${start} to ${end ?? 'present'}`

/** Một mục của hồ sơ: card có tiêu đề. `wide` chiếm cả hai cột trên màn hình lớn. */
function Section({ id, title, wide, children }: { id: string; title: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <Card aria-labelledby={id} role="region" className={cn('gap-5', wide && 'lg:col-span-2')}>
      <CardHeader>
        <CardTitle id={id} className="text-lg font-semibold">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="min-w-0">{children}</CardContent>
    </Card>
  )
}

/** Dòng thời gian dọc: vạch mảnh bên trái, chấm ngọc ở mỗi mốc. */
function Timeline({ items }: { items: { key: string; title: React.ReactNode; when: string; note?: string }[] }) {
  return (
    <ol className="grid gap-6 border-l border-border pl-6">
      {items.map((i) => (
        <li key={i.key} className="relative grid gap-1">
          <span aria-hidden="true" className="absolute top-2 -left-[calc(1.5rem+4.5px)] size-2 rounded-full bg-brand ring-4 ring-card" />
          <span className="text-foreground">{i.title}</span>
          <span className="text-sm text-muted-foreground tabular-nums">{i.when}</span>
          {i.note && <span className="text-sm">{i.note}</span>}
        </li>
      ))}
    </ol>
  )
}

const list = 'grid divide-y divide-border [&>li]:py-2.5 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0'

export default async function AboutPage() {
  if (!(await isPageShown('about'))) notFound()
  const p = await getProfile()
  if (!p) {
    return (
      <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
        <PageHead title="About" standfirst="No profile yet." />
      </div>
    )
  }

  const nowItems = (
    [
      ['Learning', p.now.learning],
      ['Reading', p.now.reading],
      ['Building', p.now.building],
    ] as const
  ).filter(([, items]) => items.length > 0)
  const hasIntro = !!(p.bio || p.cvUrl || p.socials.length > 0)

  return (
    <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
      <article>
        <PageHead
          crumbs={[{ label: 'Stephanos', href: '/' }]}
          title={p.name}
          standfirst={p.headline ? `${p.englishName}: ${p.headline}` : p.englishName}
        />

        <div className={cn('grid items-start gap-4', hasIntro && 'lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]')}>
          {hasIntro && (
            <div className="grid content-start justify-items-start gap-6 py-2">
              {p.bio && <p className="max-w-prose text-lg leading-relaxed text-foreground-2">{p.bio}</p>}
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
                  {p.socials.map((s) => (
                    <Button key={s.url} asChild size="lg" variant="outline" className="h-11 px-5 text-base">
                      <a href={s.url} rel="me noopener">
                        {s.label}
                      </a>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          )}

          {nowItems.length > 0 && (
            <Card className={cn('gap-4', !hasIntro && 'max-w-xl')}>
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
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {p.researchInterests.length > 0 && (
            <Section id="interests" title="Research interests" wide>
              <ul className="flex flex-wrap gap-2">
                {p.researchInterests.map((x) => (
                  <li key={x}>
                    <Badge variant="secondary" className="h-7 px-3 text-sm font-normal">
                      {x}
                    </Badge>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {p.education.length > 0 && (
            <Section id="education" title="Education">
              <Timeline
                items={p.education.map((e) => ({
                  key: `${e.school}-${e.start}`,
                  title: (
                    <>
                      <strong>{e.degree}</strong>, {e.school}
                    </>
                  ),
                  when: range(e.start, e.end),
                  note: e.note,
                }))}
              />
            </Section>
          )}

          {p.experience.length > 0 && (
            <Section id="experience" title="Experience">
              <Timeline
                items={p.experience.map((e) => ({
                  key: `${e.org}-${e.start}`,
                  title: (
                    <>
                      <strong>{e.role}</strong>, {e.org}
                    </>
                  ),
                  when: range(e.start, e.end),
                  note: e.description,
                }))}
              />
            </Section>
          )}

          {p.publications.length > 0 && (
            <Section id="publications" title="Publications" wide>
              <ol className={list}>
                {p.publications.map((pub) => (
                  <li key={pub.title}>
                    {pub.authors.join(', ')}. {pub.url ? <a href={pub.url}>{pub.title}</a> : pub.title}. {pub.venue && <em>{pub.venue}</em>}{' '}
                    {pub.year}.
                  </li>
                ))}
              </ol>
            </Section>
          )}

          {p.skills.length > 0 && (
            <Section id="skills" title="Skills">
              <ul className={list}>
                {p.skills.map((s) => (
                  <li key={s.name} className="flex items-center justify-between gap-4">
                    <span className="text-foreground">{s.name}</span>
                    <Badge variant="outline" className="font-normal text-muted-foreground">
                      {SKILL_LEVEL_LABEL[s.level]}
                    </Badge>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {(p.goals.short.length > 0 || p.goals.long.length > 0) && (
            <Section id="goals" title="Goals">
              <div className="grid gap-6 sm:grid-cols-2">
                {(
                  [
                    ['Short term', p.goals.short],
                    ['Long term', p.goals.long],
                  ] as const
                )
                  .filter(([, gs]) => gs.length > 0)
                  .map(([label, gs]) => (
                    <div key={label} className="grid content-start gap-2">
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
              </div>
            </Section>
          )}
        </div>
      </article>
    </div>
  )
}
