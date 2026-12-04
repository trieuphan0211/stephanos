'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { setVisibilityAction } from '@/app/admin/actions'
import { Checkbox } from '@/components/ui/checkbox'

/** Công tắc Riêng tư / Nháp trên một dòng của bảng admin; lỗi lưu thì trả lại trạng thái cũ và báo. */
export function VisibilityToggle({ id, field, value, label }: { id: string; field: 'private' | 'draft'; value: boolean; label: string }) {
  const [optimistic, setOptimistic] = useOptimistic(value)
  const [error, setError] = useState<string | null>(null)
  const [, start] = useTransition()
  return (
    <span className="inline-flex items-center gap-2">
      <Checkbox
        aria-label={label}
        checked={optimistic}
        className="size-5"
        onCheckedChange={(v) => {
          const next = v === true
          start(async () => {
            setOptimistic(next)
            const r = await setVisibilityAction(id, field, next)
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
