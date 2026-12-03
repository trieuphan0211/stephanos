import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="container-page grid min-h-[calc(100dvh-16rem)] content-center justify-items-start gap-6 py-16">
      <p className="text-sm font-medium text-brand tabular-nums">404</p>
      <h1 className="max-w-[18ch]">Không có trang này</h1>
      <p className="max-w-[48ch] text-lead text-muted-foreground">
        Trang đã đổi chỗ, chưa viết, hoặc chỉ chủ sổ tay mới xem được.
      </p>
      <Button asChild size="lg" className="h-11 px-6 text-base">
        <Link href="/">Về trang chủ</Link>
      </Button>
    </div>
  )
}
