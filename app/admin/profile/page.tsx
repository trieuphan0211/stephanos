import type { Metadata } from 'next'
import { stringify } from 'yaml'
import { saveProfileAction } from '@/app/admin/actions'
import { YamlForm } from '@/components/admin/YamlForm'
import { requireOwner } from '@/lib/auth/server'
import { getProfile } from '@/lib/profile'

export const metadata: Metadata = { title: 'Hồ sơ' }

export default async function AdminProfile() {
  await requireOwner()
  const profile = await getProfile()
  return (
    <>
      <h1 className="mb-md">Hồ sơ</h1>
      <p className="mb-lg">
        Sửa dạng YAML. Trường hợp lệ: xem <code>lib/schemas/profile.ts</code>. Không lưu số điện thoại, địa chỉ,
        giấy tờ tùy thân hay tài khoản ngân hàng.
      </p>
      <YamlForm action={saveProfileAction} initial={stringify(profile ?? {}, { lineWidth: 0 })} />
    </>
  )
}
