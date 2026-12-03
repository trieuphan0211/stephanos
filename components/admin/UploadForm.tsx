'use client'

import { UploadIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { confirmUploadAction, createUploadAction } from '@/app/admin/actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import type { Bucket } from '@/lib/storage/types'

/** Upload: xin URL ký sẵn từ server → PUT thẳng lên storage → xác nhận để ghi metadata. */
export function UploadForm({ folders }: { folders: string[] }) {
  const router = useRouter()
  const [status, setStatus] = useState<string>('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const file = form.get('file')
    if (!(file instanceof File) || file.size === 0) return setStatus('Chưa chọn file')
    const bucket = form.get('bucket') as Bucket
    const folder = String(form.get('folder'))
    setBusy(true)
    try {
      setStatus('Đang xin URL upload…')
      const up = await createUploadAction({ bucket, folder, filename: file.name, mime: file.type, size: file.size })
      setStatus('Đang tải lên…')
      const res = await fetch(up.url, {
        method: 'PUT',
        body: file,
        headers: { 'content-type': file.type, ...up.headers },
      })
      if (!res.ok) throw new Error(`Upload thất bại (${res.status})`)
      await confirmUploadAction({ bucket, path: up.path, mime: file.type })
      setStatus(`Đã tải lên: ${up.path}`)
      e.currentTarget?.reset()
      router.refresh()
    } catch (err) {
      setStatus(`Lỗi: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="max-w-[52rem] gap-5">
      <CardHeader>
        <CardTitle>
          <h2 className="text-base font-semibold tracking-normal">Tải file lên</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="up-file">
              File <span className="text-xs font-normal text-muted-foreground">ảnh hoặc PDF, tối đa 50 MB</span>
            </Label>
            <Input id="up-file" type="file" name="file" accept="image/*,application/pdf" required className="h-10 py-1.5" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="up-bucket">Bucket</Label>
              <NativeSelect id="up-bucket" name="bucket" defaultValue="public" className="w-full [&_select]:h-10">
                <NativeSelectOption value="public">public (ai cũng xem được)</NativeSelectOption>
                <NativeSelectOption value="private">private (chỉ owner)</NativeSelectOption>
              </NativeSelect>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="up-folder">Thư mục</Label>
              <NativeSelect id="up-folder" name="folder" defaultValue="misc" className="w-full [&_select]:h-10">
                {folders.map((f) => (
                  <NativeSelectOption key={f}>{f}</NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" disabled={busy} className="h-10 px-4">
              <UploadIcon aria-hidden="true" />
              Tải lên
            </Button>
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {status}
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
