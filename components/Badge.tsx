/** Nhãn trạng thái nhỏ bằng chữ (không dùng emoji làm icon). */
const TONE = {
  neutral: 'bg-paper-3 text-ink-2',
  // Riêng tư: khối mực sáng, đọc được ngay.
  private: 'bg-ink text-paper',
  // Nháp: viền đứt.
  draft: 'border border-dashed border-rule-2 text-ink',
  // Xanh ngọc: tối đa một nhãn mỗi màn hình.
  accent: 'bg-brand text-brand-foreground',
} as const

export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof TONE; children: React.ReactNode }) {
  return (
    <span className={`face-label inline-block shrink-0 px-xs text-xs leading-[1.7] whitespace-nowrap ${TONE[tone]}`}>
      {children}
    </span>
  )
}
