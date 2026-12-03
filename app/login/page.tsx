import type { Metadata } from 'next'
import { Suspense } from 'react'
import { SignInButton } from '@/components/admin/AuthButtons'
import { Mark } from '@/components/Mark'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata: Metadata = { title: 'Đăng nhập', robots: { index: false, follow: false } }

export default function LoginPage({ searchParams }: PageProps<'/login'>) {
  return (
    <div className="container-page flex min-h-[calc(100dvh-16rem)] items-center justify-center py-16">
      <Card className="w-full max-w-sm gap-6">
        <CardHeader className="justify-items-center gap-3 text-center">
          <Mark size={48} className="text-foreground" />
          <CardTitle>
            <h1 className="text-2xl">Đăng nhập</h1>
          </CardTitle>
          <CardDescription>Khu vực quản trị chỉ dành cho chủ sổ tay.</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<SignInButton />}>
            <LoginBody searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  )
}

async function LoginBody({ searchParams }: { searchParams: PageProps<'/login'>['searchParams'] }) {
  const sp = await searchParams
  const next = typeof sp.next === 'string' ? sp.next : '/admin'
  const error = typeof sp.error === 'string' ? sp.error : undefined
  return (
    <div className="grid gap-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            Không đăng nhập được ({error}). Chỉ tài khoản GitHub của chủ sổ tay mới được phép.
          </AlertDescription>
        </Alert>
      )}
      <SignInButton next={next} />
    </div>
  )
}
