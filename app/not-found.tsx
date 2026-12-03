import Link from 'next/link'
import { PageHead } from '@/components/PageHead'

export default function NotFound() {
  return (
    <div className="container-page pt-2xl pb-(--section-gap-s)">
      <PageHead title="Không có trang này" standfirst="Trang đã đổi chỗ, chưa viết, hoặc chỉ chủ sổ tay mới xem được." />
      <p>
        <Link href="/" className="btn">
          Về trang chủ
        </Link>
      </p>
    </div>
  )
}
