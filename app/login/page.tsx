import type { Metadata } from 'next'
import { Suspense } from 'react'
import { SignInButton } from '@/components/admin/AuthButtons'

export const metadata: Metadata = { title: 'Đăng nhập', robots: { index: false, follow: false } }

export default function LoginPage({ searchParams }: PageProps<'/login'>) {
  return (
    <>
      <h1>Đăng nhập</h1>
      <p>Khu vực quản trị chỉ dành cho chủ sổ tay.</p>
      <Suspense fallback={<SignInButton />}>
        <LoginBody searchParams={searchParams} />
      </Suspense>
    </>
  )
}

async function LoginBody({ searchParams }: { searchParams: PageProps<'/login'>['searchParams'] }) {
  const sp = await searchParams
  const next = typeof sp.next === 'string' ? sp.next : '/admin'
  const error = typeof sp.error === 'string' ? sp.error : undefined
  return (
    <>
      {error && <p role="alert">Không đăng nhập được ({error}). Chỉ tài khoản GitHub của chủ sổ tay mới được phép.</p>}
      <SignInButton next={next} />
    </>
  )
}
