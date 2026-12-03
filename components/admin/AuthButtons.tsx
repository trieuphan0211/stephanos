'use client'

import { LogInIcon, LogOutIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth/client'

export function SignInButton({ next = '/admin' }: { next?: string }) {
  const [busy, setBusy] = useState(false)
  // Chỉ cho phép chuyển hướng nội bộ (chống open redirect).
  const callbackURL = next.startsWith('/') && !next.startsWith('//') ? next : '/admin'
  return (
    <Button
      type="button"
      size="lg"
      className="h-11 w-full text-base"
      disabled={busy}
      aria-busy={busy || undefined}
      onClick={async () => {
        setBusy(true)
        await authClient.signIn.social({ provider: 'github', callbackURL, errorCallbackURL: '/login' })
      }}
    >
      <LogInIcon aria-hidden="true" />
      {busy ? 'Đang chuyển tới GitHub…' : 'Đăng nhập bằng GitHub'}
    </Button>
  )
}

export function SignOutButton({ className }: { className?: string }) {
  const router = useRouter()
  return (
    <Button
      type="button"
      variant="ghost"
      className={className}
      onClick={async () => {
        await authClient.signOut()
        router.push('/')
        router.refresh()
      }}
    >
      <LogOutIcon aria-hidden="true" />
      Đăng xuất
    </Button>
  )
}
