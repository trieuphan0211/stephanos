import Link from 'next/link'
import type { Route } from 'next'
import { fieldLabel, labelOf, REFERENCES } from '@/lib/display'
import type { CollectionName } from '@/lib/schemas/collections'

// Bảng thông tin của một entry, sinh từ data. Hiển thị chung cho mọi collection
// (GĐ6 sẽ có trang chuyên biệt cho papers / experiments / concepts).

const LINK_FIELDS = new Set(['repo', 'demo', 'code', 'url', 'wandb', 'credentialUrl', 'pdf', 'notebook', 'file'])
const ENUM_FIELDS = new Set(['status', 'result', 'field', 'type', 'kind', 'area', 'frequency', 'category'])
/** Trường hiển thị riêng (không nằm trong bảng). */
const SEPARATE = new Set(['bibtex', 'quotes', 'keyResults', 'hyperparams', 'metrics', 'description', 'photos'])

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

export function EntryMeta({
  collection,
  data,
  publicRefs,
}: {
  collection: CollectionName
  data: Record<string, unknown>
  /** Slug công khai theo collection đích; tham chiếu tới slug KHÔNG công khai bị bỏ hẳn. */
  publicRefs: Partial<Record<CollectionName, string[]>>
}) {
  const refs = REFERENCES[collection] ?? {}
  const rows: { key: string; label: string; value: React.ReactNode }[] = []

  for (const [key, raw] of Object.entries(data)) {
    if (raw === undefined || raw === null || raw === '' || SEPARATE.has(key)) continue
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
          <Link href={`/${target}/${s}` as Route}>{s}</Link>
        </span>
      ))
    } else if (key === 'arxiv') {
      value = <ExternalLink href={`https://arxiv.org/abs/${encodeURIComponent(String(raw))}`}>{String(raw)}</ExternalLink>
    } else if (key === 'roadmapNode') {
      value = <Link href={`/roadmap#${String(raw)}` as Route}>{String(raw)}</Link>
    } else if (LINK_FIELDS.has(key) && typeof raw === 'string' && isLinkable(raw)) {
      value = <ExternalLink href={raw}>{raw.replace(/^https?:\/\//, '')}</ExternalLink>
    } else if (ENUM_FIELDS.has(key) && typeof raw === 'string') {
      value = labelOf(raw)
    } else if (key === 'rating' && typeof raw === 'number') {
      value = <span aria-label={`${raw} trên 5`}>{'★'.repeat(raw) + '☆'.repeat(5 - raw)}</span>
    } else if (key === 'progress' && typeof raw === 'number') {
      value = `${raw}%`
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
    (k) => data[k] && typeof data[k] === 'object' && Object.keys(data[k] as object).length > 0,
  )
  const keyResults = Array.isArray(data.keyResults) ? (data.keyResults as { text: string; progress: number }[]) : []
  const quotes = Array.isArray(data.quotes) ? (data.quotes as string[]) : []

  return (
    <>
      {typeof data.description === 'string' && data.description && <p className="lead">{data.description}</p>}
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
      {keyResults.length > 0 && (
        <section aria-label={fieldLabel('keyResults')}>
          <h2>{fieldLabel('keyResults')}</h2>
          <ul>
            {keyResults.map((kr) => (
              <li key={kr.text}>
                {kr.text}{' '}
                <progress max={100} value={kr.progress} aria-label={`${kr.progress}%`} /> {kr.progress}%
              </li>
            ))}
          </ul>
        </section>
      )}
      {quotes.length > 0 && (
        <section aria-label={fieldLabel('quotes')}>
          <h2>{fieldLabel('quotes')}</h2>
          {quotes.map((q) => (
            <blockquote key={q}>{q}</blockquote>
          ))}
        </section>
      )}
      {typeof data.bibtex === 'string' && data.bibtex && (
        <section aria-label="BibTeX">
          <h2>BibTeX</h2>
          <pre>
            <code>{data.bibtex}</code>
          </pre>
        </section>
      )}
    </>
  )
}
