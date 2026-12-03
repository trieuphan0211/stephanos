'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { authClient } from '@/lib/auth/client'

export function SignInButton({ next = '/admin' }: { next?: string }) {
  const [busy, setBusy] = useState(false)
  // Chỉ cho phép chuyển hướng nội bộ (chống open redirect).
  const callbackURL = next.startsWith('/') && !next.startsWith('//') ? next : '/admin'
  return (
    <button
      type="button"
      className="btn"
      disabled={busy}
      aria-busy={busy || undefined}
      onClick={async () => {
        setBusy(true)
        await authClient.signIn.social({ provider: 'github', callbackURL, errorCallbackURL: '/login' })
      }}
    >
      {busy ? 'Đang chuyển tới GitHub…' : 'Đăng nhập bằng GitHub'}
    </button>
  )
}

export function SignOutButton() {
  const router = useRouter()
  return (
    <button
      type="button"
      onClick={async () => {
        await authClient.signOut()
        router.push('/')
        router.refresh()
      }}
    >
      Đăng xuất
    </button>
  )
}
