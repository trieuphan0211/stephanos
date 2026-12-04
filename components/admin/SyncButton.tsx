'use client'

import { RefreshCwIcon } from 'lucide-react'
import { useState, useTransition } from 'react'
import { syncAction } from '@/app/admin/actions'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import type { SyncReport } from '@/lib/admin/sync'

export function SyncButton() {
  const [report, setReport] = useState<SyncReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()
  return (
    <div className="grid justify-items-start gap-4">
      <Button
        type="button"
        variant="outline"
        className="h-10 px-4"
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
        <RefreshCwIcon aria-hidden="true" className={pending ? 'animate-spin' : undefined} />
        {pending ? 'Syncing…' : 'Sync from storage'}
      </Button>
      <div aria-live="polite" className="w-full">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>Error: {error}</AlertDescription>
          </Alert>
        )}
        {report && (
          <dl className="meta text-sm">
            <div>
              <dt>Updated</dt>
              <dd>{report.updated.length ? report.updated.join(', ') : '0'}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{report.created.length ? report.created.join(', ') : '0'}</dd>
            </div>
            <div>
              <dt>Missing files</dt>
              <dd>{report.missing.length ? report.missing.join(', ') : '0'}</dd>
            </div>
            {report.errors.length > 0 && (
              <div>
                <dt>Errors</dt>
                <dd className="text-destructive">{report.errors.join('; ')}</dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </div>
  )
}
