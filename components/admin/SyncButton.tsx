'use client'

import { useState, useTransition } from 'react'
import { syncAction } from '@/app/admin/actions'
import type { SyncReport } from '@/lib/admin/sync'

export function SyncButton() {
  const [report, setReport] = useState<SyncReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()
  return (
    <div>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null)
            try {
              setReport(await syncAction())
            } catch (e) {
              setError(e instanceof Error ? e.message : String(e))
            }
          })
        }
      >
        {pending ? 'Đang đồng bộ…' : 'Đồng bộ từ storage'}
      </button>
      <div aria-live="polite">
        {error && <p role="alert">Lỗi: {error}</p>}
        {report && (
          <ul>
            <li>Cập nhật: {report.updated.length ? report.updated.join(', ') : '0'}</li>
            <li>Tạo mới: {report.created.length ? report.created.join(', ') : '0'}</li>
            <li>Thiếu file: {report.missing.length ? report.missing.join(', ') : '0'}</li>
            {report.errors.length > 0 && <li>Lỗi: {report.errors.join('; ')}</li>}
          </ul>
        )}
      </div>
    </div>
  )
}
