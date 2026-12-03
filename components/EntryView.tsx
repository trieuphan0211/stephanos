import { ConceptLinks } from '@/components/ConceptLinks'
import { EntryExtras, EntryFacts, entryDescription } from '@/components/EntryMeta'
import { Markdown } from '@/components/Markdown'
import { PageHead } from '@/components/PageHead'
import { TagList } from '@/components/TagList'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { dateLabel } from '@/lib/display'
import type { Entry } from '@/lib/entries/types'
import type { EntryLink } from '@/lib/public'
import type { CollectionName } from '@/lib/schemas/collections'

// Thân trang chi tiết một entry, dùng chung cho trang public và sổ tay riêng (/me).
// Component này KHÔNG tự đọc dữ liệu: trang gọi nó quyết định nguồn (public hay owner), nên không thể lộ nhầm.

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

export function EntryView({ entry: e, html, crumbs, refs, concept, base = '', toolbar }: EntryViewProps) {
  const data = e.data as Record<string, unknown>
  const when = dateLabel(e.collection, e.date, data)
  return (
    <article>
      {toolbar}
      <PageHead crumbs={crumbs} title={e.title} aside={when && <time dateTime={when}>{when}</time>} standfirst={entryDescription(data)} />
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-x-12">
        <div className="grid min-w-0 grid-cols-1 gap-12">
          <Markdown html={html} />
          <EntryExtras data={data} />
          {concept && <ConceptLinks related={concept[0]} backlinks={concept[1]} base={base} />}
        </div>
        <aside aria-labelledby="facts" className="min-w-0 lg:sticky lg:top-24">
          <Card className="gap-4">
            <CardHeader>
              <CardTitle id="facts" className="text-base font-semibold">
                Thông tin
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6">
              <EntryFacts collection={e.collection} data={data} publicRefs={refs} base={base} />
              <TagList tags={e.tags} linked={base === ''} />
            </CardContent>
          </Card>
        </aside>
      </div>
    </article>
  )
}
