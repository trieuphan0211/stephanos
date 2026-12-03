'use client'

import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip, type ChartOptions, type Plugin } from 'chart.js'
import { useTheme } from 'next-themes'
import { useEffect, useId, useMemo, useState } from 'react'
import { Bar } from 'react-chartjs-2'
import { cssTokenReader } from '@/lib/css-color'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// Biểu đồ cột ngang: MỘT metric mỗi lần (metric khác thang đo thì không chung trục).
// Một chuỗi số liệu → một màu (--chart-1, đã kiểm bằng dataviz validator cho cả sáng và tối), không cần chú thích.
// Màu lấy từ token CSS lúc chạy, nên đổi theme là vẽ lại. Bảng bên dưới là bản dạng bảng của biểu đồ.

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

/** Nhãn giá trị ở đầu mỗi cột (màu chữ, không phải màu cột): chênh lệch nhỏ vẫn đọc được. */
const valueLabels = (color: string, font: string): Plugin<'bar'> => ({
  id: 'valueLabels',
  afterDatasetsDraw(chart) {
    const { ctx } = chart
    const meta = chart.getDatasetMeta(0)
    const values = chart.data.datasets[0]?.data ?? []
    ctx.save()
    ctx.fillStyle = color
    ctx.font = `500 13px ${font}`
    ctx.textBaseline = 'middle'
    meta.data.forEach((bar, i) => {
      const v = values[i]
      if (typeof v === 'number') ctx.fillText(String(v), bar.x + 8, bar.y)
    })
    ctx.restore()
  },
})

export type MetricRow = { id: string; label: string; title: string; values: Record<string, number> }

type Colors = { bar: string; text: string; value: string; grid: string; surface: string; ink: string; font: string }

function readColors(): Colors {
  const v = cssTokenReader()
  return {
    bar: v('--chart-1'),
    text: v('--muted-foreground'),
    value: v('--foreground'),
    grid: v('--border'),
    surface: v('--popover'),
    ink: v('--popover-foreground'),
    font: getComputedStyle(document.body).fontFamily,
  }
}

export function MetricChart({ rows, metrics }: { rows: MetricRow[]; metrics: string[] }) {
  const uid = useId()
  const { resolvedTheme } = useTheme()
  const [metric, setMetric] = useState<string>(metrics[0] ?? '')
  const [colors, setColors] = useState<Colors | null>(null)

  // Đọc lại màu khi đổi theme (next-themes đổi class trên <html> trước lần render này).
  useEffect(() => {
    const id = requestAnimationFrame(() => setColors(readColors()))
    return () => cancelAnimationFrame(id)
  }, [resolvedTheme])

  // Cao xuống thấp để so độ lớn; thí nghiệm không có metric này thì bỏ khỏi biểu đồ.
  const shown = useMemo(
    () => rows.filter((r) => typeof r.values[metric] === 'number').sort((a, b) => (b.values[metric] ?? 0) - (a.values[metric] ?? 0)),
    [rows, metric],
  )

  const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const options: ChartOptions<'bar'> | null = colors && {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    animation: reduceMotion ? false : { duration: 300 },
    font: { family: colors.font },
    layout: { padding: { right: 56 } }, // chỗ cho nhãn giá trị
    scales: {
      x: {
        beginAtZero: true,
        grid: { color: colors.grid, lineWidth: 1 },
        border: { display: false },
        ticks: { color: colors.text, font: { family: colors.font, size: 12 } },
      },
      y: {
        grid: { display: false },
        border: { color: colors.grid },
        ticks: { color: colors.text, font: { family: colors.font, size: 13 } },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: colors.surface,
        titleColor: colors.ink,
        bodyColor: colors.ink,
        borderColor: colors.grid,
        borderWidth: 1,
        padding: 10,
        displayColors: false,
        titleFont: { family: colors.font, weight: 600 },
        bodyFont: { family: colors.font },
        callbacks: {
          title: (items) => (items[0] && shown[items[0].dataIndex]?.title) ?? '',
          label: (item) => `${metric}: ${item.parsed.x}`,
        },
      },
    },
  }

  const data = colors && {
    labels: shown.map((r) => r.label),
    datasets: [
      {
        label: metric,
        data: shown.map((r) => r.values[metric] ?? 0),
        backgroundColor: colors.bar,
        hoverBackgroundColor: colors.bar,
        borderRadius: 4,
        borderSkipped: 'start' as const, // chỉ bo đầu cột (phía giá trị), gốc cột vuông ở trục
        barThickness: 20,
        // Vùng trỏ chuột rộng hơn thân cột.
        categoryPercentage: 1,
      },
    ],
  }

  return (
    <div className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h3 className="text-lg" id={`${uid}-title`}>
          {metric}
        </h3>
        {metrics.length > 1 && (
          <div className="grid gap-1.5">
            <label className="text-xs font-medium text-muted-foreground" id={`${uid}-l`}>
              Metric
            </label>
            <Select value={metric} onValueChange={setMetric}>
              <SelectTrigger aria-labelledby={`${uid}-l`} className="h-10 min-w-36 data-[size=default]:h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {metrics.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
      <div style={{ height: shown.length * 44 + 48 }} className="relative min-w-0">
        {options && data && colors && (
          <Bar
            options={options}
            data={data}
            plugins={[valueLabels(colors.value, colors.font)]}
            role="img"
            aria-labelledby={`${uid}-title`}
            aria-describedby={`${uid}-desc`}
          />
        )}
      </div>
      <p id={`${uid}-desc`} className="sr-only">
        {shown.map((r) => `${r.label}: ${r.values[metric]}`).join('; ')}
      </p>
    </div>
  )
}
