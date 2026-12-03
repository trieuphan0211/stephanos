'use client'

import { useActionState } from 'react'
import type { FormState } from '@/app/admin/actions'

/** Form một ô YAML (hồ sơ, roadmap). Server validate bằng Zod và trả lỗi chi tiết. */
export function YamlForm({
  action,
  initial,
  rows = 30,
}: {
  action: (prev: FormState, form: FormData) => Promise<FormState>
  initial: string
  rows?: number
}) {
  const [state, formAction, pending] = useActionState(action, undefined)
  return (
    <form action={formAction} className="admin-form">
      {state?.error && (
        <div role="alert" className="admin-error">
          <strong>{state.error}</strong>
          <ul>{state.issues?.map((i) => <li key={i}>{i}</li>)}</ul>
        </div>
      )}
      {!state?.error && state?.issues && <p role="status" className="admin-status">
          {state.issues.join(' ')}
        </p>}
      <textarea name="yaml" defaultValue={initial} rows={rows} className="code" spellCheck={false} />
      <div className="flex flex-wrap gap-sm">
        <button type="submit" disabled={pending}>
          {pending ? 'Đang lưu…' : 'Lưu'}
        </button>
      </div>
    </form>
  )
}
