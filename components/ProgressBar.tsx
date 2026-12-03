/** Thanh tiến độ 0–100. Phần đã xong bằng xanh ngọc, nhãn % bằng chữ số đều. */
export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <span className="inline-flex min-w-40 items-center gap-sm">
      <span
        className="relative h-0.5 flex-1 overflow-hidden bg-rule-2"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={v}
        aria-label={label ?? 'Tiến độ'}
      >
        {/* Vẽ bằng transform (không animate width). */}
        <span className="absolute inset-0 origin-left bg-accent" style={{ transform: `scaleX(${v / 100})` }} />
      </span>
      <span className="face-label tabular min-w-[3.5ch] text-right text-sm text-ink">{v}%</span>
    </span>
  )
}
