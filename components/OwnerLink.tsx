import type { Route } from 'next'
import Link from 'next/link'
import { getSessionCookie } from 'better-auth/cookies'
import { headers } from 'next/headers'
import { NotebookPenIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ME } from '@/lib/me-nav'

/**
 * Nút "Sổ tay của tôi" trên đầu trang, chỉ hiện khi trình duyệt có cookie phiên.
 * Chỉ kiểm tra LẠC QUAN (không gọi DB): cookie giả chỉ làm hiện một link, /me vẫn tự requireOwner().
 * Đọc headers() nên phải nằm trong <Suspense> (trang public vẫn prerender phần còn lại).
 */
export async function OwnerLink() {
  if (!getSessionCookie(await headers())) return null
  return (
    <Button asChild variant="ghost" size="icon">
      <Link href={ME as Route} aria-label="Sổ tay của tôi" title="Sổ tay của tôi">
        <NotebookPenIcon className="size-4" aria-hidden="true" />
      </Link>
    </Button>
  )
}
