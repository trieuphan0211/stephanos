import { Badge as UiBadge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

/** Nhãn trạng thái (riêng tư, nháp, công khai...) dựng trên Badge của shadcn. Chữ, không emoji. */
const TONE = {
  neutral: 'border-transparent bg-secondary text-secondary-foreground',
  // Riêng tư: khối mực đảo màu, đọc được ngay.
  private: 'border-transparent bg-foreground text-background',
  // Nháp: viền đứt.
  draft: 'border-dashed border-border-strong bg-transparent text-foreground',
  // Xanh ngọc: tối đa một nhãn mỗi màn hình.
  accent: 'border-transparent bg-brand text-brand-foreground',
} as const

export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof TONE; children: React.ReactNode }) {
  return <UiBadge className={cn('shrink-0 font-medium', TONE[tone])}>{children}</UiBadge>
}
