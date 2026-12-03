'use client'

import { useActionState, useState, useTransition } from 'react'
import { previewAction, saveEntryAction, type FormState } from '@/app/admin/actions'
import { Badge } from '@/components/Badge'
import type { FieldSpec } from '@/lib/admin/fields'

export type EntryFormProps = {
  collection: string
  id?: string
  specs: FieldSpec[]
  common: { title: string; slug: string; tags: string; private: boolean; draft: boolean }
  values: Record<string, string>
  body: string
  alwaysPrivate: boolean
}

export function EntryForm(p: EntryFormProps) {
  const [state, action, saving] = useActionState<FormState, FormData>(saveEntryAction, undefined)
  const [body, setBody] = useState(p.body)
  const [preview, setPreview] = useState<string | null>(null)
  const [previewing, startPreview] = useTransition()

  return (
    <form action={action} className="admin-form">
      <input type="hidden" name="collection" value={p.collection} />
      {p.id && <input type="hidden" name="id" value={p.id} />}

      {state?.error && (
        <div role="alert" className="admin-error">
          <strong>{state.error}</strong>
          {state.issues && (
            <ul>
              {state.issues.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <fieldset className="admin-fieldset">
        <legend>Chung</legend>
        <label>
          Tiêu đề *
          <input name="title" defaultValue={p.common.title} required />
        </label>
        <label>
          Slug <small>(bỏ trống để tự sinh từ tiêu đề)</small>
          <input name="slug" defaultValue={p.common.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" />
        </label>
        <label>
          Tags <small>(cách nhau bằng dấu phẩy)</small>
          <input name="tags" defaultValue={p.common.tags} />
        </label>
        {p.alwaysPrivate ? (
          <p className="flex items-center gap-xs text-ink"><Badge tone="private">riêng tư</Badge> Collection này luôn private: khách không bao giờ thấy.</p>
        ) : (
          <label className="check">
            <input type="checkbox" name="private" defaultChecked={p.common.private} /> Riêng tư (khách không thấy)
          </label>
        )}
        <label className="check">
          <input type="checkbox" name="draft" defaultChecked={p.common.draft} /> Bản nháp
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Thông tin</legend>
        {p.specs.map((s) => (
          <Field key={s.name} spec={s} value={p.values[s.name] ?? ''} />
        ))}
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Thân bài (Markdown)</legend>
        <div className="admin-toolbar">
          <button
            type="button"
            onClick={() =>
              preview === null ? startPreview(async () => setPreview(await previewAction(body))) : setPreview(null)
            }
            disabled={previewing}
          >
            {preview === null ? (previewing ? 'Đang render…' : 'Xem trước') : 'Sửa tiếp'}
          </button>
          <small>Công thức KaTeX: $…$ hoặc $…$. Liên kết concept: [[slug]]</small>
        </div>
        {/* Giữ textarea trong DOM khi xem trước để form vẫn gửi đi thân bài */}
        <textarea
          name="body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={22}
          className="code"
          hidden={preview !== null}
          spellCheck={false}
        />
        {preview !== null && (
          // HTML do pipeline server render (đã bỏ raw HTML và URL nguy hiểm).
          <div className="admin-preview prose" dangerouslySetInnerHTML={{ __html: preview }} />
        )}
      </fieldset>

      <div className="flex flex-wrap gap-sm">
        <button type="submit" disabled={saving}>
          {saving ? 'Đang lưu…' : 'Lưu'}
        </button>
      </div>
    </form>
  )
}

function Field({ spec, value }: { spec: FieldSpec; value: string }) {
  const name = `d.${spec.name}`
  const label = (
    <>
      {spec.name}
      {spec.required && ' *'}
      {spec.kind === 'list' && <small> (mỗi dòng một mục)</small>}
      {spec.kind === 'yaml' && <small> (YAML)</small>}
    </>
  )
  switch (spec.kind) {
    case 'checkbox':
      return (
        <label className="check">
          <input type="checkbox" name={name} defaultChecked={value === 'on'} /> {spec.name}
        </label>
      )
    case 'select':
      return (
        <label>
          {label}
          <select name={name} defaultValue={value} required={spec.required}>
            {!spec.required && <option value="">(không)</option>}
            {spec.options?.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      )
    case 'textarea':
    case 'list':
    case 'yaml':
      return (
        <label>
          {label}
          <textarea
            name={name}
            defaultValue={value}
            rows={spec.kind === 'textarea' ? 3 : 4}
            required={spec.required && spec.kind === 'textarea'}
            spellCheck={spec.kind === 'textarea'}
            className={spec.kind === 'yaml' ? 'code' : undefined}
          />
        </label>
      )
    default:
      return (
        <label>
          {label}
          <input
            name={name}
            defaultValue={value}
            required={spec.required}
            type={spec.kind === 'date' ? 'date' : spec.kind === 'url' ? 'url' : spec.kind === 'number' ? 'number' : 'text'}
            min={spec.min}
            max={spec.max}
            step={spec.kind === 'number' ? (spec.integer ? 1 : 'any') : undefined}
          />
        </label>
      )
  }
}
