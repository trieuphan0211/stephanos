import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { deleteEntryAction } from '@/app/admin/actions'
import { ArrowLeftIcon, CheckIcon, ExternalLinkIcon } from 'lucide-react'
import { AdminHead } from '@/components/admin/AdminHead'
import { EntryForm } from '@/components/admin/EntryForm'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formProps } from '@/lib/admin/form-props'
import { requireOwner } from '@/lib/auth/server'
import { COLLECTIONS, isCollectionName } from '@/lib/schemas/collections'
import { getEntryById, isEntryPublic } from '@/lib/visibility'

export const metadata: Metadata = { title: 'Edit' }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function EditEntry({ params, searchParams }: PageProps<'/admin/[collection]/[id]'>) {
  const owner = await requireOwner()
  const { collection, id } = await params
  if (!isCollectionName(collection) || !UUID.test(id)) notFound()
  const entry = await getEntryById(id, owner)
  if (!entry || entry.collection !== collection) notFound()
  const saved = (await searchParams).saved === '1'

  return (
    <>
      <AdminHead
        title={entry.title}
        above={
          <>
            <Button asChild variant="ghost" size="sm" className="-ml-2.5 text-muted-foreground">
              <Link href={`/admin/${collection}` as Route}>
                <ArrowLeftIcon aria-hidden="true" />
                {COLLECTIONS[collection].label}
              </Link>
            </Button>
            {isEntryPublic(entry) && (
              <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
                <Link href={`/${collection}/${entry.slug}` as Route}>
                  <ExternalLinkIcon aria-hidden="true" />
                  View public page
                </Link>
              </Button>
            )}
          </>
        }
      />
      {saved && (
        <Alert role="status" className="mb-6 max-w-[52rem] border-brand/40 text-brand">
          <CheckIcon aria-hidden="true" />
          <AlertDescription className="text-brand">Saved.</AlertDescription>
        </Alert>
      )}
      <EntryForm
        {...formProps(collection, {
          id: entry.id,
          title: entry.title,
          slug: entry.slug,
          tags: entry.tags,
          private: entry.private,
          draft: entry.draft,
          data: entry.data as Record<string, unknown>,
          body: entry.body,
        })}
      />
      <Card className="mt-10 max-w-[52rem] gap-4 border-destructive/40 ring-destructive/30">
        <CardHeader>
          <CardTitle>
            <h2 className="text-lg tracking-normal text-destructive">Delete this entry</h2>
          </CardTitle>
          <CardDescription>Also deletes the .md file in storage. This cannot be undone.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={deleteEntryAction}>
            <input type="hidden" name="collection" value={collection} />
            <input type="hidden" name="id" value={entry.id} />
            <details className="group">
              <summary className="w-fit cursor-pointer list-none rounded-md border border-destructive/50 px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10 group-open:mb-3">
                I want to delete this entry
              </summary>
              <Button type="submit" variant="destructive">
                Delete permanently
              </Button>
            </details>
          </form>
        </CardContent>
      </Card>
    </>
  )
}
