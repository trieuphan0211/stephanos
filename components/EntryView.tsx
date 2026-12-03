import { ExternalLinkIcon } from 'lucide-react'
import { ConceptLinks } from '@/components/ConceptLinks'
import { CopyButton } from '@/components/CopyButton'
import { EntryExtras, EntryFacts, entryDescription } from '@/components/EntryMeta'
import { Markdown } from '@/components/Markdown'
import { PageHead } from '@/components/PageHead'
import { ProgressBar } from '@/components/ProgressBar'
import { TagList } from '@/components/TagList'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { dateLabel, DISPLAY, labelOf } from '@/lib/display'
import type { Entry } from '@/lib/entries/types'
import type { EntryLink } from '@/lib/public'
import type { CollectionName } from '@/lib/schemas/collections'

// Trang chi tiết một entry, dùng chung cho trang public và sổ tay riêng (/me).
// Component này KHÔNG tự đọc dữ liệu: trang gọi nó quyết định nguồn (public hay owner), nên không thể lộ nhầm.
//
// Bố cục theo CHỨC NĂNG của collection:
//   paper      thẻ Trích dẫn (tác giả, nơi công bố, arXiv/PDF/Code, Copy BibTeX) thay cho thẻ Thông tin
//   article    blog: khổ đọc dài, không có cột Thông tin
//   experiment bảng chỉ số nổi bật ngay dưới tiêu đề, rồi ghi chép
//   goal       tiến độ chung + kết quả then chốt lên đầu
//   shelf      sách, media: "bìa" chữ và thông tin bên trái, cảm nhận bên phải
//   aside      còn lại (dự án, khái niệm, học tập, du lịch...): thân bài + thẻ Thông tin bên phải

export type EntryViewProps = {
  entry: Entry
  /** HTML đã render và lọc (renderPublicMarkdown hoặc renderOwnerMarkdown). */
  html: string
  crumbs: { label: string; href?: string }[]
  /** Slug được phép link theo collection đích (bảng "Thông tin"). */
  refs: Partial<Record<CollectionName, string[]>>
  /** Concept: [liên quan, backlinks]. */
  concept: [EntryLink[], EntryLink[]] | null
  /** Tiền tố đường dẫn: '' trang public, '/me' sổ tay riêng. */
  base?: string
  /** Thanh công cụ phía trên tiêu đề (chỉ sổ tay riêng dùng). */
  toolbar?: React.ReactNode
}

type Layout = 'paper' | 'article' | 'experiment' | 'goal' | 'shelf' | 'aside'
const LAYOUT: Partial<Record<CollectionName, Layout>> = {
  papers: 'paper',
  blog: 'article',
  experiments: 'experiment',
  goals: 'goal',
  books: 'shelf',
  media: 'shelf',
}

/* eslint-disable @typescript-eslint/no-explicit-any -- data đã được Zod parse đúng kiểu theo collection */
export function EntryView(props: EntryViewProps) {
  const { entry: e, html, crumbs, toolbar, base = '' } = props
  const data = e.data as any
  const when = dateLabel(e.collection, e.date, data)
  const layout = LAYOUT[e.collection] ?? 'aside'
  const badge = DISPLAY[e.collection].badge?.(e)
  const head = (standfirst?: React.ReactNode, aside: React.ReactNode = when && <time dateTime={when}>{when}</time>) => (
    <PageHead crumbs={crumbs} title={e.title} aside={aside} standfirst={standfirst} />
  )
  const tags = <TagList tags={e.tags} linked={base === ''} />

  if (layout === 'paper') {
    const links = [
      data.arxiv && { label: 'arXiv', href: `https://arxiv.org/abs/${encodeURIComponent(data.arxiv)}` },
      data.pdf && { label: 'PDF', href: data.pdf },
      data.code && { label: 'Code', href: data.code },
    ].filter(Boolean) as { label: string; href: string }[]
    // Nơi công bố thường đã kèm năm ("NAACL 2019"): chỉ thêm năm khi chưa có.
    const venue = data.venue ? (String(data.venue).includes(String(data.year)) ? data.venue : `${data.venue}, ${data.year}`) : String(data.year)
    return (
      <article>
        {toolbar}
        {head(undefined, null)}
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-x-12">
          <Markdown html={html} />
          {/* Thẻ trích dẫn: đọc như dòng tham khảo của bài báo, kèm nút mở bản gốc và Copy BibTeX. */}
          <aside aria-labelledby="cite" className="min-w-0 lg:sticky lg:top-24 max-lg:order-first">
            <Card className="gap-4">
              <CardHeader>
                <CardTitle id="cite" className="text-base font-semibold">
                  Trích dẫn
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <p className="text-foreground-2">{data.authors.join(', ')}</p>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
                  <span>{venue}</span>
                  {badge && <Badge variant="secondary">{badge}</Badge>}
                </p>
                {(links.length > 0 || data.bibtex) && (
                  <div className="flex flex-wrap gap-2">
                    {links.map((l) => (
                      <Button key={l.label} asChild variant="outline" size="sm">
                        <a href={l.href} rel="noopener noreferrer" target="_blank">
                          {l.label}
                          <ExternalLinkIcon aria-hidden="true" />
                        </a>
                      </Button>
                    ))}
                    {data.bibtex && <CopyButton text={data.bibtex} label="Copy BibTeX" />}
                  </div>
                )}
                {data.topics?.length > 0 && <p className="text-sm text-muted-foreground">Chủ đề: {data.topics.join(', ')}</p>}
                {tags}
              </CardContent>
            </Card>
          </aside>
        </div>
      </article>
    )
  }

  if (layout === 'article') {
    return (
      <article className="grid max-w-[52rem] gap-12">
        <div>
          {toolbar}
          {head(entryDescription(data), when && <time dateTime={when}>{[labelOf(data.kind), when].join(', ')}</time>)}
        </div>
        <Markdown html={html} />
        {e.tags.length > 0 && <footer className="border-t border-border pt-6">{tags}</footer>}
      </article>
    )
  }

  if (layout === 'goal') {
    const krs: { text: string; progress: number }[] = data.keyResults
    const avg = krs.length ? Math.round(krs.reduce((s, k) => s + k.progress, 0) / krs.length) : 0
    return (
      <article className="grid max-w-[52rem] gap-12">
        <div>
          {toolbar}
          {head([data.period, labelOf(data.area), badge].filter(Boolean).join(', '), null)}
          <div className="mb-6 grid gap-2 sm:grid-cols-[minmax(0,1fr)_16rem] sm:items-center sm:gap-8">
            <span className="text-sm text-muted-foreground">Tiến độ chung</span>
            <ProgressBar value={avg} label="Tiến độ chung" />
          </div>
          {krs.length > 0 && (
            <ul className="grid gap-4 border-y border-border py-6">
              {krs.map((k) => (
                <li key={k.text} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_16rem] sm:items-center sm:gap-8">
                  <span className="text-lg text-foreground">{k.text}</span>
                  <ProgressBar value={k.progress} label={k.text} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <Markdown html={html} />
        {e.tags.length > 0 && <footer className="border-t border-border pt-6">{tags}</footer>}
      </article>
    )
  }

  if (layout === 'shelf') {
    return (
      <article>
        {toolbar}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-14">
          <aside className="grid gap-6 lg:sticky lg:top-24">
            {/* "Bìa" chữ: chưa có ảnh bìa thật, dùng tên sách và tác giả trên khối có gáy màu ngọc. */}
            <div className="relative flex aspect-[2/3] max-w-60 flex-col justify-between overflow-hidden rounded-md border border-border bg-card p-5 pl-6 before:absolute before:inset-y-0 before:left-0 before:w-2 before:bg-brand/70">
              <span className="font-serif text-2xl leading-snug text-foreground">{e.title}</span>
              <span className="text-sm text-foreground-2">{data.author ?? labelOf(data.kind)}</span>
            </div>
            <EntryFacts collection={e.collection} data={data} publicRefs={props.refs} base={base} skip={['author']} />
            {tags}
          </aside>
          <div className="grid min-w-0 gap-12">
            {head()}
            <Markdown html={html} />
            <EntryExtras data={data} />
          </div>
        </div>
      </article>
    )
  }

  // aside + experiment
  const metrics = layout === 'experiment' ? Object.entries((data.metrics ?? {}) as Record<string, number>) : []
  return (
    <article>
      {toolbar}
      {head(entryDescription(data))}
      {layout === 'experiment' && (
        <section aria-label="Kết quả" className="mb-12 grid gap-6 border-y border-border py-6">
          <p className="max-w-prose text-lead text-foreground">
            <span className="text-muted-foreground">Giả thuyết: </span>
            {data.hypothesis}
          </p>
          {metrics.length > 0 && (
            <dl className="flex flex-wrap gap-x-10 gap-y-4">
              {metrics.map(([k, v]) => (
                <div key={k} className="grid gap-0.5">
                  <dt className="order-2 text-sm text-muted-foreground">{k}</dt>
                  <dd className="order-1 text-3xl font-semibold text-foreground tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {badge && <p className="text-foreground-2">Kết luận: {badge}</p>}
        </section>
      )}
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-x-12">
        <div className="grid min-w-0 grid-cols-1 gap-12">
          <Markdown html={html} />
          <EntryExtras data={data} />
          {props.concept && <ConceptLinks related={props.concept[0]} backlinks={props.concept[1]} base={base} />}
        </div>
        <aside aria-labelledby="facts" className="min-w-0 lg:sticky lg:top-24">
          <Card className="gap-4">
            <CardHeader>
              <CardTitle id="facts" className="text-base font-semibold">
                Thông tin
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6">
              <EntryFacts
                collection={e.collection}
                data={data}
                publicRefs={props.refs}
                base={base}
                skip={layout === 'experiment' ? ['metrics', 'hypothesis', 'result'] : []}
              />
              {tags}
            </CardContent>
          </Card>
        </aside>
      </div>
    </article>
  )
}
/* eslint-enable @typescript-eslint/no-explicit-any */
