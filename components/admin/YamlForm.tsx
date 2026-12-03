'use client'

import { CheckIcon, SaveIcon } from 'lucide-react'
import { useActionState } from 'react'
import type { FormState } from '@/app/admin/actions'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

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
    <form action={formAction} className="grid max-w-[52rem] gap-4">
      {state?.error && (
        <Alert variant="destructive">
          <AlertTitle>{state.error}</AlertTitle>
          {state.issues && state.issues.length > 0 && (
            <AlertDescription>
              <ul className="list-disc pl-5">
                {state.issues.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </AlertDescription>
          )}
        </Alert>
      )}
      {!state?.error && state?.issues && (
        <Alert role="status" className="border-brand/40">
          <CheckIcon aria-hidden="true" className="text-brand" />
          <AlertDescription className="text-brand">{state.issues.join(' ')}</AlertDescription>
        </Alert>
      )}
      <Textarea name="yaml" aria-label="Nội dung YAML" defaultValue={initial} rows={rows} className="font-mono text-sm leading-relaxed" spellCheck={false} />
      <div className="sticky bottom-4 z-10 flex justify-end">
        <Button type="submit" size="lg" disabled={pending} className="h-11 px-6 text-base shadow-lg shadow-umbra/20">
          <SaveIcon aria-hidden="true" />
          {pending ? 'Đang lưu…' : 'Lưu'}
        </Button>
      </div>
    </form>
  )
}
