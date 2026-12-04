import 'server-only'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { nextCookies } from 'better-auth/next-js'
import { and, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from '@/db'
import * as schema from '@/db/schema'
import type { OwnerSession } from './owner'

/** GitHub user ID (số) duy nhất được phép đăng nhập. */
function ownerGithubId(): string {
  const id = process.env.OWNER_GITHUB_ID?.trim()
  if (!id || !/^\d+$/.test(id)) throw new Error('OWNER_GITHUB_ID is missing or invalid (must be the numeric GitHub ID)')
  return id
}

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: { user: schema.user, session: schema.session, account: schema.account, verification: schema.verification },
  }),
  // Chỉ đăng nhập bằng GitHub; KHÔNG bật email/password.
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID ?? '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? '',
    },
  },
  user: {
    // Lớp chặn 1: chạy khi tạo user, liên kết tài khoản và MỖI lần đăng nhập lại bằng OAuth.
    // better-auth "fail closed": hook ném lỗi → từ chối.
    validateUserInfo: ({ source }) => {
      const profileId = source.oauth?.profile?.id
      if (source.oauth?.providerId !== 'github' || String(profileId) !== ownerGithubId()) {
        return { error: 'not_owner', errorDescription: 'This account is not allowed to sign in.' }
      }
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 14, // 14 ngày
    updateAge: 60 * 60 * 24,
  },
  telemetry: { enabled: false },
  plugins: [nextCookies()], // phải là plugin cuối cùng
})

/**
 * Lớp chặn 2: kiểm tra session ở server VÀ tài khoản GitHub gắn với session đúng là owner.
 * Trả về OwnerSession (giấy chứng nhận để đọc dữ liệu private) hoặc null.
 */
export async function getOwner(): Promise<OwnerSession | null> {
  const s = await auth.api.getSession({ headers: await headers() })
  if (!s) return null
  const acc = await db.query.account.findFirst({
    where: and(eq(schema.account.userId, s.user.id), eq(schema.account.providerId, 'github')),
    columns: { accountId: true },
  })
  if (acc?.accountId !== ownerGithubId()) return null
  return { userId: s.user.id } as OwnerSession
}

/** Dùng trong trang admin và MỌI Server Action ghi dữ liệu. Không phải owner → về trang đăng nhập. */
export async function requireOwner(): Promise<OwnerSession> {
  const owner = await getOwner()
  if (!owner) redirect('/login')
  return owner
}
