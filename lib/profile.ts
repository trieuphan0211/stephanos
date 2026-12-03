import 'server-only'
import { cacheTag } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { profile } from '@/db/schema'
import { profileSchema, type Profile } from '@/lib/schemas/profile'

/** Hồ sơ là dữ liệu công khai → được cache; admin lưu thì revalidateTag('profile'). */
export async function getProfile(): Promise<Profile | null> {
  'use cache'
  cacheTag('profile')
  const row = await db.query.profile.findFirst({ where: eq(profile.id, 1) })
  return row ? profileSchema.parse(row.data) : null
}
