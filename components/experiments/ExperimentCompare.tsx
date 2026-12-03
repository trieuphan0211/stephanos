import Link from 'next/link'
import type { Route } from 'next'
import { MetricChart, type MetricRow } from '@/components/experiments/MetricChart'
import { labelOf } from '@/lib/display'
import type { EntrySummary } from '@/lib/entries/types'

// So sánh các thí nghiệm công khai: bảng metrics (luôn có, cũng là bản dạng bảng của biểu đồ)
// và biểu đồ cột ngang cho từng metric. Chỉ hiện khi có ít nhất 2 thí nghiệm có metrics.

type Exp = {
  slug: string
  title: string
  result: string
  hyperparams: Record<string, string | number | boolean>
  metrics: Record<string, number>
}

/** Số nhỏ (learning rate) viết dạng 2e-5 thay vì 0.00002. */
export function formatValue(v: string | number | boolean): string {
  if (typeof v !== 'number') return String(v)
  if (v !== 0 && Math.abs(v) < 1e-3) return v.toExponential()
  return String(v)
}

export function ExperimentCompare({ entries }: { entries: EntrySummary[] }) {
  const exps: Exp[] = entries
    .map((e) => {
      const d = e.data as Partial<Exp>
      return { slug: e.slug, title: e.title, result: d.result ?? '', hyperparams: d.hyperparams ?? {}, metrics: d.metrics ?? {} }
    })
    .filter((e) => Object.keys(e.metrics).length > 0)
  if (exps.length < 2) return null

  const metricNames = [...new Set(exps.flatMap((e) => Object.keys(e.metrics)))]
  // Chỉ hiện hyperparam có giá trị KHÁC nhau giữa các thí nghiệm: đó là biến đang được thử.
  const varying = [...new Set(exps.flatMap((e) => Object.keys(e.hyperparams)))].filter(
    (k) => new Set(exps.map((e) => formatValue(e.hyperparams[k] ?? '–'))).size > 1,
  )
  const shortLabel = (e: Exp) => (varying.length ? varying.map((k) => `${k} ${formatValue(e.hyperparams[k] ?? '–')}`).join(', ') : e.title)

  const rows: MetricRow[] = exps.map((e) => ({ id: e.slug, label: shortLabel(e), title: e.title, values: e.metrics }))

  return (
    <section aria-labelledby="compare" className="mb-12 grid gap-6">
      <div className="grid gap-1">
        <h2 id="compare" className="text-2xl">
          So sánh thí nghiệm
        </h2>
        {varying.length > 0 && <p className="text-muted-foreground">Khác nhau ở {varying.join(', ')}.</p>}
      </div>

      <MetricChart rows={rows} metrics={metricNames} />

      {/* Cột tên thí nghiệm ghim bên trái: trên điện thoại cuộn ngang vẫn biết hàng nào là thí nghiệm nào. */}
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full border-collapse text-left text-sm tabular-nums">
          <caption className="sr-only">Metrics của từng thí nghiệm</caption>
          <thead>
            <tr className="border-b border-border-strong">
              <th scope="col" className="sticky left-0 bg-background px-4 py-3 font-medium text-foreground">
                Thí nghiệm
              </th>
              {varying.map((k) => (
                <th key={k} scope="col" className="px-4 py-3 font-medium whitespace-nowrap text-foreground">
                  {k}
                </th>
              ))}
              {metricNames.map((m) => (
                <th key={m} scope="col" className="px-4 py-3 text-right font-medium whitespace-nowrap text-foreground">
                  {m}
                </th>
              ))}
              <th scope="col" className="px-4 py-3 font-medium text-foreground">
                Kết quả
              </th>
            </tr>
          </thead>
          <tbody>
            {exps.map((e) => (
              <tr key={e.slug} className="border-b border-border last:border-b-0">
                <th scope="row" className="sticky left-0 min-w-40 bg-background px-4 py-3 font-normal sm:min-w-56">
                  <Link href={`/experiments/${e.slug}` as Route} className="text-foreground">
                    {e.title}
                  </Link>
                </th>
                {varying.map((k) => (
                  <td key={k} className="px-4 py-3 whitespace-nowrap text-foreground">
                    {formatValue(e.hyperparams[k] ?? '–')}
                  </td>
                ))}
                {metricNames.map((m) => (
                  <td key={m} className="px-4 py-3 text-right text-foreground">
                    {e.metrics[m] ?? '–'}
                  </td>
                ))}
                <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{labelOf(e.result)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
