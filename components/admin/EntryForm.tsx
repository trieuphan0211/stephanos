'use client'

import { EyeIcon, PencilIcon, SaveIcon } from 'lucide-react'
import { useActionState, useState, useTransition } from 'react'
import { previewAction, saveEntryAction, type FormState } from '@/app/admin/actions'
import { Badge } from '@/components/Badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { ImageField } from '@/components/admin/ImageField'
import type { FieldSpec } from '@/lib/admin/fields'

export type EntryFormProps = {
  collection: string
  id?: string
  specs: FieldSpec[]
  common: { title: string; slug: string; tags: string; private: boolean; draft: boolean }
  values: Record<string, string>
  body: string
  alwaysPrivate: boolean
  /** 'me': lưu xong quay về trang đọc trong sổ tay riêng thay vì form admin. */
  returnTo?: 'me'
}

/** Nhóm trường: một Card có tiêu đề (không card lồng card). */
function Group({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <Card className="gap-5">
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle>
          <h2 className="text-base font-semibold tracking-normal">{title}</h2>
        </CardTitle>
        {action}
      </CardHeader>
      <CardContent className="grid gap-5">{children}</CardContent>
    </Card>
  )
}

/** Một trường: nhãn phía trên, gợi ý nhỏ bên cạnh nhãn. */
function FieldRow({ id, label, hint, children }: { id: string; label: React.ReactNode; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="flex flex-wrap items-baseline gap-x-2">
        {label}
        {hint && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}
      </Label>
      {children}
    </div>
  )
}

function CheckRow({ id, name, defaultChecked, children }: { id: string; name: string; defaultChecked: boolean; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5">
      <Checkbox id={id} name={name} defaultChecked={defaultChecked} />
      <Label htmlFor={id} className="font-normal text-foreground">
        {children}
      </Label>
    </div>
  )
}

const control = 'h-10'

export function EntryForm(p: EntryFormProps) {
  const [state, action, saving] = useActionState<FormState, FormData>(saveEntryAction, undefined)
  const [body, setBody] = useState(p.body)
  const [preview, setPreview] = useState<string | null>(null)
  const [previewing, startPreview] = useTransition()

  return (
    <form action={action} className="grid max-w-[52rem] gap-6">
      <input type="hidden" name="collection" value={p.collection} />
      {p.id && <input type="hidden" name="id" value={p.id} />}
      {p.returnTo && <input type="hidden" name="returnTo" value={p.returnTo} />}

      {state?.error && (
        <Alert variant="destructive">
          <AlertTitle>{state.error}</AlertTitle>
          {state.issues && (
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

      <Group title="General">
        <FieldRow id="f-title" label="Title *">
          <Input id="f-title" name="title" defaultValue={p.common.title} required className={control} />
        </FieldRow>
        <div className="grid gap-5 sm:grid-cols-2">
          <FieldRow id="f-slug" label="Slug" hint="leave empty to generate">
            <Input id="f-slug" name="slug" defaultValue={p.common.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" className={control} />
          </FieldRow>
          <FieldRow id="f-tags" label="Tags" hint="comma separated">
            <Input id="f-tags" name="tags" defaultValue={p.common.tags} className={control} />
          </FieldRow>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          {p.alwaysPrivate ? (
            <p className="flex items-center gap-2 text-sm text-foreground">
              <Badge tone="private">private</Badge> This collection is always private: visitors never see it.
            </p>
          ) : (
            <CheckRow id="f-private" name="private" defaultChecked={p.common.private}>
              Private (hidden from visitors)
            </CheckRow>
          )}
          <CheckRow id="f-draft" name="draft" defaultChecked={p.common.draft}>
            Draft
          </CheckRow>
        </div>
      </Group>

      {p.specs.length > 0 && (
        <Group title="Details">
          {p.specs.map((s) => (
            <Field key={s.name} spec={s} value={p.values[s.name] ?? ''} collection={p.collection} />
          ))}
        </Group>
      )}

      <Group
        title="Body (Markdown)"
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8"
            onClick={() => (preview === null ? startPreview(async () => setPreview(await previewAction(body))) : setPreview(null))}
            disabled={previewing}
          >
            {preview === null ? <EyeIcon aria-hidden="true" /> : <PencilIcon aria-hidden="true" />}
            {preview === null ? (previewing ? 'Rendering…' : 'Preview') : 'Keep editing'}
          </Button>
        }
      >
        <p className="-mt-2 text-xs text-muted-foreground">KaTeX: $…$ or $$…$$. Concept link: [[slug]]</p>
        {/* Giữ textarea trong DOM khi xem trước để form vẫn gửi đi thân bài */}
        <Textarea
          name="body"
          aria-label="Body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={22}
          className="min-h-96 font-mono text-sm leading-relaxed"
          hidden={preview !== null}
          spellCheck={false}
        />
        {preview !== null && (
          // HTML do pipeline server render (đã bỏ raw HTML và URL nguy hiểm).
          <div
            className="prose max-w-none overflow-x-auto rounded-lg border border-border bg-background p-6"
            dangerouslySetInnerHTML={{ __html: preview }}
          />
        )}
      </Group>

      {/* Thanh lưu dính đáy khi cuộn form dài. */}
      <div className="sticky bottom-4 z-10 flex justify-end">
        <Button type="submit" size="lg" disabled={saving} className="h-11 px-6 text-base shadow-lg shadow-umbra/20">
          <SaveIcon aria-hidden="true" />
          {saving ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </form>
  )
}

function Field({ spec, value, collection }: { spec: FieldSpec; value: string; collection: string }) {
  const name = `d.${spec.name}`
  const id = `f-d-${spec.name}`
  const label = `${spec.name}${spec.required ? ' *' : ''}`
  const hint = spec.kind === 'list' ? 'one item per line' : spec.kind === 'yaml' ? 'YAML' : undefined
  switch (spec.kind) {
    case 'image':
      return <ImageField id={id} name={name} label={label} defaultValue={value} required={spec.required} folder={collection} />
    case 'checkbox':
      return (
        <CheckRow id={id} name={name} defaultChecked={value === 'on'}>
          {spec.name}
        </CheckRow>
      )
    case 'select':
      return (
        <FieldRow id={id} label={label}>
          <NativeSelect id={id} name={name} defaultValue={value} required={spec.required} className="w-full [&_select]:h-10">
            {!spec.required && <NativeSelectOption value="">(none)</NativeSelectOption>}
            {spec.options?.map((o) => (
              <NativeSelectOption key={o}>{o}</NativeSelectOption>
            ))}
          </NativeSelect>
        </FieldRow>
      )
    case 'textarea':
    case 'list':
    case 'yaml':
      return (
        <FieldRow id={id} label={label} hint={hint}>
          <Textarea
            id={id}
            name={name}
            defaultValue={value}
            rows={spec.kind === 'textarea' ? 3 : 4}
            required={spec.required && spec.kind === 'textarea'}
            spellCheck={spec.kind === 'textarea'}
            className={spec.kind === 'yaml' ? 'font-mono text-sm' : undefined}
          />
        </FieldRow>
      )
    default:
      return (
        <FieldRow id={id} label={label}>
          <Input
            id={id}
            name={name}
            defaultValue={value}
            required={spec.required}
            className={control}
            type={spec.kind === 'date' ? 'date' : spec.kind === 'url' ? 'url' : spec.kind === 'number' ? 'number' : 'text'}
            min={spec.min}
            max={spec.max}
            step={spec.kind === 'number' ? (spec.integer ? 1 : 'any') : undefined}
          />
        </FieldRow>
      )
  }
}
