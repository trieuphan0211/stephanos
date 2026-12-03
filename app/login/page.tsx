import type { Metadata } from 'next'
import { Suspense } from 'react'
import { SignInButton } from '@/components/admin/AuthButtons'
import { PageHead } from '@/components/PageHead'

export const metadata: Metadata = { title: 'Đăng nhập', robots: { index: false, follow: false } }

export default function LoginPage({ searchParams }: PageProps<'/login'>) {
  return (
    <div className="container-page pt-2xl pb-(--section-gap-s)">
      <PageHead title="Đăng nhập" standfirst="Khu vực quản trị chỉ dành cho chủ sổ tay." />
      <Suspense fallback={<SignInButton />}>
        <LoginBody searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

async function LoginBody({ searchParams }: { searchParams: PageProps<'/login'>['searchParams'] }) {
  const sp = await searchParams
  const next = typeof sp.next === 'string' ? sp.next : '/admin'
  const error = typeof sp.error === 'string' ? sp.error : undefined
  return (
    <div className="grid justify-items-start gap-md">
      {error && (
        <p role="alert" className="alert">
          Không đăng nhập được ({error}). Chỉ tài khoản GitHub của chủ sổ tay mới được phép.
        </p>
      )}
      <SignInButton next={next} />
    </div>
  )
}
