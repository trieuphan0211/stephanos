'use client'

import { useActionState, useEffect, useRef } from 'react'
import { SendIcon } from 'lucide-react'
import { quickNoteAction, type NoteState } from '@/app/me/actions'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

/** Ô ghi nhanh: Ctrl+Enter (⌘+Enter) để lưu; lưu xong ô trống lại và giữ con trỏ để ghi tiếp. */
export function QuickNote() {
  const [state, action, saving] = useActionState<NoteState, FormData>(quickNoteAction, undefined)
  const form = useRef<HTMLFormElement>(null)
  const box = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (state?.ok) {
      form.current?.reset()
      box.current?.focus()
    }
  }, [state])
  return (
    <form ref={form} action={action} className="grid gap-3">
      <Label htmlFor="quick-note" className="text-base font-semibold">
        Ghi nhanh
      </Label>
      <Textarea
        ref={box}
        id="quick-note"
        name="text"
        rows={3}
        placeholder="Một ý tưởng, một việc vừa học… Markdown được."
        aria-describedby="quick-note-help"
        className="min-h-24 text-base"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault()
            form.current?.requestSubmit()
          }
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p id="quick-note-help" role="status" className="text-sm text-muted-foreground">
          {state?.error ?? (state?.ok ? 'Đã lưu vào Nhật ký.' : 'Ctrl+Enter để lưu vào Nhật ký, chỉ bạn thấy.')}
        </p>
        <Button type="submit" disabled={saving} className="h-10 px-4">
          <SendIcon aria-hidden="true" />
          {saving ? 'Đang lưu…' : 'Lưu'}
        </Button>
      </div>
    </form>
  )
}
