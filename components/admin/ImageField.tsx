'use client'

import { LinkIcon, Loader2Icon, UploadIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { confirmUploadAction, createUploadAction } from '@/app/admin/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

// Trường ảnh trong form entry: hai cách điền cùng một giá trị (URL ảnh).
// 1. Tải file lên: đưa thẳng lên bucket public (thư mục = tên collection), xong tự điền URL.
// 2. Dán link: ảnh có sẵn ở đâu đó (hoặc đường dẫn copy từ /admin/files).
// Giá trị gửi đi nằm ở một input ẩn, nên đổi qua lại giữa hai cách không mất ảnh đã chọn.

type Mode = 'upload' | 'link'

export function ImageField({
  id,
  name,
  label,
  defaultValue,
  required,
  folder,
}: {
  id: string
  name: string
  label: string
  defaultValue: string
  required: boolean
  folder: string
}) {
  const [url, setUrl] = useState(defaultValue)
  const [mode, setMode] = useState<Mode>(defaultValue ? 'link' : 'upload')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  async function upload(file: File) {
    if (!file.type.startsWith('image/')) return setStatus('Error: please choose an image file')
    setBusy(true)
    try {
      setStatus('Uploading…')
      const up = await createUploadAction({ bucket: 'public', folder, filename: file.name, mime: file.type, size: file.size })
      const res = await fetch(up.url, { method: 'PUT', body: file, headers: { 'content-type': file.type, ...up.headers } })
      if (!res.ok) throw new Error(`Upload failed (${res.status})`)
      const { url: publicUrl } = await confirmUploadAction({ bucket: 'public', path: up.path, mime: file.type })
      if (!publicUrl) throw new Error('No public URL for the uploaded file')
      setUrl(publicUrl)
      setStatus(`Uploaded: ${up.path}`)
    } catch (err) {
      setStatus(`Error: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setBusy(false)
    }
  }

  const tab = (m: Mode, icon: React.ReactNode, text: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === m}
      aria-controls={`${id}-panel`}
      onClick={() => setMode(m)}
      className={cn(
        'inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4',
        mode === m && 'bg-background text-foreground shadow-sm',
      )}
    >
      {icon}
      {text}
    </button>
  )

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        <div role="tablist" aria-label={`How to add ${label}`} className="inline-flex rounded-lg bg-muted p-1">
          {tab('upload', <UploadIcon aria-hidden="true" />, 'Upload file')}
          {tab('link', <LinkIcon aria-hidden="true" />, 'Paste link')}
        </div>
      </div>

      <input type="hidden" name={name} value={url} />

      <div id={`${id}-panel`} role="tabpanel" className="grid gap-2">
        {mode === 'upload' ? (
          <>
            <Input
              id={id}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              disabled={busy}
              required={required && !url}
              onChange={(e) => {
                const f = e.currentTarget.files?.[0]
                if (f) void upload(f)
              }}
              className="h-10 py-1.5"
            />
            <p className="text-xs text-muted-foreground">
              Saved to the public bucket, folder <code>{folder}</code>. Up to 50 MB.
            </p>
          </>
        ) : (
          <Input id={id} type="text" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} required={required} placeholder="https://… or /api/local-files/…" className="h-10" />
        )}
        <p aria-live="polite" className={cn('flex items-center gap-1.5 text-sm text-muted-foreground empty:hidden', status.startsWith('Error') && 'text-destructive')}>
          {busy && <Loader2Icon aria-hidden="true" className="size-4 animate-spin" />}
          {status}
        </p>
      </div>

      {url && (
        <div className="flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- xem trước URL bất kỳ */}
          <img src={url} alt="Preview" className="max-h-40 max-w-60 rounded-lg border border-border bg-muted object-contain" />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setUrl('')
              setStatus('')
            }}
          >
            <XIcon aria-hidden="true" />
            Remove
          </Button>
        </div>
      )}
    </div>
  )
}
