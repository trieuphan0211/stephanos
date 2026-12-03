import type { Metadata } from 'next'
import { stringify } from 'yaml'
import { saveProfileAction } from '@/app/admin/actions'
import { AdminHead } from '@/components/admin/AdminHead'
import { YamlForm } from '@/components/admin/YamlForm'
import { requireOwner } from '@/lib/auth/server'
import { getProfile } from '@/lib/profile'

export const metadata: Metadata = { title: 'Hồ sơ' }

export default async function AdminProfile() {
  await requireOwner()
  const profile = await getProfile()
  return (
    <>
      <AdminHead
        title="Hồ sơ"
        description={
          <>
            Sửa dạng YAML. Trường hợp lệ: xem{' '}
            <code className="rounded bg-muted px-1 py-0.5 text-foreground">lib/schemas/profile.ts</code>. Không lưu số điện thoại,
            địa chỉ, giấy tờ tùy thân hay tài khoản ngân hàng.
          </>
        }
      />
      <YamlForm action={saveProfileAction} initial={stringify(profile ?? {}, { lineWidth: 0 })} />
    </>
  )
}
