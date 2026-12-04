/** Thanh tiến độ 0–100: rãnh bo tròn, phần đã xong màu ngọc, nhãn % bằng chữ số đều. */
export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <span className="inline-flex min-w-40 items-center gap-3">
      <span
        className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={v}
        aria-label={label ?? 'Progress'}
      >
        {/* Vẽ bằng transform (không animate width). */}
        <span className="absolute inset-0 origin-left rounded-full bg-brand" style={{ transform: `scaleX(${v / 100})` }} />
      </span>
      <span className="min-w-[3.5ch] text-right text-sm font-medium text-foreground tabular-nums">{v}%</span>
    </span>
  )
}
