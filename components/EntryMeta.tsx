import Link from 'next/link'
import type { Route } from 'next'
import { CopyButton } from '@/components/CopyButton'
import { DISPLAY, fieldLabel, labelOf, linkLabel, REFERENCES } from '@/lib/display'
import { ProgressBar } from '@/components/ProgressBar'
import type { CollectionName } from '@/lib/schemas/collections'

// Thông tin của một entry, sinh từ data. Hiển thị chung cho mọi collection
// (GĐ6 sẽ có trang chuyên biệt cho papers / experiments / concepts).
//  - EntryFacts: bảng thông số (dl) + bảng hyperparams/metrics, đặt ở cột phụ.
//  - EntryExtras: key results, trích dẫn, BibTeX, đặt trong cột bài viết.

const LINK_FIELDS = new Set(['repo', 'demo', 'code', 'url', 'wandb', 'credentialUrl', 'pdf', 'notebook', 'file'])
const ENUM_FIELDS = new Set(['status', 'result', 'field', 'type', 'kind', 'area', 'frequency', 'category'])
/** Trường hiển thị riêng (không nằm trong bảng). */
// `related` (concept) có mục riêng kèm tiêu đề và backlinks (ConceptLinks).
const SEPARATE = new Set(['related', 'bibtex', 'quotes', 'keyResults', 'hyperparams', 'metrics', 'description', 'photos'])

const isLinkable = (v: string) => /^https?:\/\//.test(v) || (v.startsWith('/') && !v.startsWith('//'))

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return /^https?:\/\//.test(href) ? (
    <a href={href} rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <a href={href}>{children}</a>
  )
}

export function EntryFacts({
  collection,
  data,
  publicRefs,
  base = '',
  skip = [],
}: {
  collection: CollectionName
  data: Record<string, unknown>
  /** Slug công khai theo collection đích; tham chiếu tới slug KHÔNG công khai bị bỏ hẳn. */
  publicRefs: Partial<Record<CollectionName, string[]>>
  /** Tiền tố đường dẫn: '' trang public, '/me' sổ tay riêng. */
  base?: string
  /** Trường đã hiện ở chỗ khác của trang (vd đầu trang paper): không lặp lại. */
  skip?: string[]
}) {
  const refs = REFERENCES[collection] ?? {}
  const rows: { key: string; label: string; value: React.ReactNode }[] = []

  for (const [key, raw] of Object.entries(data)) {
    // Ngày đã hiện cạnh tiêu đề (dateKey) thì không lặp lại trong bảng.
    if (raw === undefined || raw === null || raw === '' || SEPARATE.has(key) || key === DISPLAY[collection].dateKey || skip.includes(key)) continue
    if (Array.isArray(raw) && raw.length === 0) continue
    let value: React.ReactNode

    if (refs[key]) {
      const target = refs[key]
      const allowed = new Set(publicRefs[target] ?? [])
      const slugs = (Array.isArray(raw) ? raw : [raw]).map(String).filter((s) => allowed.has(s))
      if (slugs.length === 0) continue
      value = slugs.map((s, i) => (
        <span key={s}>
          {i > 0 && ', '}
          <Link href={`${base}/${target}/${s}` as Route}>{s}</Link>
        </span>
      ))
    } else if (key === 'arxiv') {
      value = <ExternalLink href={`https://arxiv.org/abs/${encodeURIComponent(String(raw))}`}>{String(raw)}</ExternalLink>
    } else if (key === 'roadmapNode') {
      value = <Link href={`/roadmap#${String(raw)}` as Route}>{String(raw)}</Link>
    } else if (LINK_FIELDS.has(key) && typeof raw === 'string' && isLinkable(raw)) {
      value = (
        <ExternalLink href={raw}>
          {/* <wbr> sau mỗi "/" để xuống dòng ở ranh giới đường dẫn, không cắt giữa tên repo. */}
          {linkLabel(raw)
            .split('/')
            .map((part, i) => (
              <span key={i}>
                {i > 0 && (
                  <>
                    /<wbr />
                  </>
                )}
                {part}
              </span>
            ))}
        </ExternalLink>
      )
    } else if (ENUM_FIELDS.has(key) && typeof raw === 'string') {
      value = labelOf(raw)
    } else if (key === 'rating' && typeof raw === 'number') {
      value = `${raw} out of 5`
    } else if (key === 'progress' && typeof raw === 'number') {
      value = <ProgressBar value={raw} label={fieldLabel(key)} />
    } else if (Array.isArray(raw)) {
      value = raw.map(String).join(', ')
    } else if (typeof raw === 'object') {
      continue
    } else {
      value = String(raw)
    }
    rows.push({ key, label: fieldLabel(key), value })
  }

  const records = (['hyperparams', 'metrics'] as const).filter(
    (k) => !skip.includes(k) && data[k] && typeof data[k] === 'object' && Object.keys(data[k] as object).length > 0,
  )
  if (rows.length === 0 && records.length === 0) return null
  return (
    <div className="grid gap-6">
      {rows.length > 0 && (
        <dl className="meta">
          {rows.map((r) => (
            <div key={r.key}>
              <dt>{r.label}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {records.map((k) => (
        <table key={k} className="kv">
          <caption>{fieldLabel(k)}</caption>
          <tbody>
            {Object.entries(data[k] as Record<string, unknown>).map(([name, v]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{String(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  )
}

/** Câu mô tả ngắn của entry (nếu có), dùng làm standfirst dưới tiêu đề. */
export const entryDescription = (data: Record<string, unknown>) =>
  typeof data.description === 'string' && data.description ? data.description : undefined

/** Phần phụ dưới thân bài: kết quả then chốt, trích dẫn, BibTeX. `skip`: phần đã hiện ở đầu trang. */
export function EntryExtras({ data, skip = [] }: { data: Record<string, unknown>; skip?: string[] }) {
  const keyResults = !skip.includes('keyResults') && Array.isArray(data.keyResults) ? (data.keyResults as { text: string; progress: number }[]) : []
  const quotes = Array.isArray(data.quotes) ? (data.quotes as string[]) : []
  const bibtex = !skip.includes('bibtex') && typeof data.bibtex === 'string' && data.bibtex ? data.bibtex : undefined
  if (keyResults.length === 0 && quotes.length === 0 && !bibtex) return null
  return (
    <div className="grid min-w-0 max-w-prose grid-cols-1 gap-12">
      {keyResults.length > 0 && (
        <section aria-labelledby="kr" className="min-w-0">
          <h2 id="kr" className="mb-4 text-2xl">
            {fieldLabel('keyResults')}
          </h2>
          <ul className="kr">
            {keyResults.map((kr) => (
              <li key={kr.text}>
                <span>{kr.text}</span>
                <ProgressBar value={kr.progress} label={kr.text} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {quotes.length > 0 && (
        <section aria-labelledby="quotes" className="min-w-0">
          <h2 id="quotes" className="mb-4 text-2xl">
            {fieldLabel('quotes')}
          </h2>
          {quotes.map((q) => (
            <blockquote key={q} className="mb-4 border-l-2 border-brand pl-5 font-serif text-lead leading-[1.45] text-foreground italic">
              {q}
            </blockquote>
          ))}
        </section>
      )}
      {bibtex && (
        <section aria-labelledby="bibtex" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="bibtex" className="text-2xl">
              BibTeX
            </h2>
            <CopyButton text={bibtex} label="Copy BibTeX" />
          </div>
          <pre>
            <code>{bibtex}</code>
          </pre>
        </section>
      )}
    </div>
  )
}
