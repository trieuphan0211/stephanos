import type { Metadata } from 'next'
import { stringify } from 'yaml'
import { saveProfileAction } from '@/app/admin/actions'
import { AdminHead } from '@/components/admin/AdminHead'
import { YamlForm } from '@/components/admin/YamlForm'
import { requireOwner } from '@/lib/auth/server'
import { getProfile } from '@/lib/profile'

export const metadata: Metadata = { title: 'Profile' }

export default async function AdminProfile() {
  await requireOwner()
  const profile = await getProfile()
  return (
    <>
      <AdminHead
        title="Profile"
        description={
          <>
            Edit as YAML. Valid fields: see <code className="rounded bg-muted px-1 py-0.5 text-foreground">lib/schemas/profile.ts</code>. Email and
            phone are shown publicly on /about. Never store addresses, ID documents or bank accounts.
          </>
        }
      />
      <YamlForm action={saveProfileAction} initial={stringify(profile ?? {}, { lineWidth: 0 })} />
    </>
  )
}
