'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { confirmUploadAction, createUploadAction } from '@/app/admin/actions'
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
    <form onSubmit={onSubmit} className="admin-fieldset">
      <label>
        File (ảnh hoặc PDF, tối đa 50 MB)
        <input type="file" name="file" accept="image/*,application/pdf" required />
      </label>
      <label>
        Bucket
        <select name="bucket" defaultValue="public">
          <option value="public">public (ai cũng xem được)</option>
          <option value="private">private (chỉ owner)</option>
        </select>
      </label>
      <label>
        Thư mục
        <select name="folder" defaultValue="misc">
          {folders.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </label>
      <div>
        <button type="submit" disabled={busy}>
          Tải lên
        </button>
      </div>
      <p aria-live="polite" className="admin-status">
        {status}
      </p>
    </form>
  )
}
