/** Nhãn trạng thái nhỏ bằng chữ (không dùng emoji làm icon). */
const TONE = {
  neutral: 'border-rule-2 text-ink-2',
  // Riêng tư: khối mực đặc, đọc được ngay.
  private: 'border-ink bg-ink text-paper',
  // Nháp: viền đứt.
  draft: 'border-dashed border-rule-2 text-ink',
  // Ngọc bích: tối đa một nhãn mỗi màn hình.
  accent: 'border-accent bg-accent text-accent-ink',
} as const

export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof TONE; children: React.ReactNode }) {
  return (
    <span className={`face-label inline-block shrink-0 border px-xs text-xs leading-[1.6] whitespace-nowrap ${TONE[tone]}`}>
      {children}
    </span>
  )
}
