'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { setPageHiddenAction } from '@/app/admin/actions'
import { Checkbox } from '@/components/ui/checkbox'

/** Ô "Hiện cho khách" của một trang public; lỗi lưu thì trả lại trạng thái cũ và báo. */
export function PageToggle({ page, shown, label, disabled }: { page: string; shown: boolean; label: string; disabled?: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(shown)
  const [error, setError] = useState<string | null>(null)
  const [, start] = useTransition()
  return (
    <span className="inline-flex items-center gap-2">
      <Checkbox
        aria-label={label}
        checked={optimistic}
        disabled={disabled}
        className="size-5"
        onCheckedChange={(v) => {
          const next = v === true
          start(async () => {
            setOptimistic(next)
            const r = await setPageHiddenAction(page, !next)
            setError(r?.error ?? null)
          })
        }}
      />
      {error && (
        <span role="alert" className="text-sm text-destructive">
          {error}
        </span>
      )}
    </span>
  )
}
