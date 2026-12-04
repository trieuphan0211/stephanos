import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, join, relative, sep } from 'node:path'
import { assertSafePath, type BodyStore, type Bucket, type FileStore } from './types'

// Lưu trên đĩa trong .local-content/ (đã gitignore). Chỉ dành cho dev/offline.
export const LOCAL_ROOT = join(process.cwd(), '.local-content')
const etagOf = (text: string) => createHash('sha256').update(text).digest('hex').slice(0, 32)

export const localFilePath = (bucket: Bucket, path: string) => {
  assertSafePath(path)
  return join(LOCAL_ROOT, 'files', bucket, path)
}

export const localBodyStore: BodyStore = {
  async read(path) {
    assertSafePath(path)
    try {
      const text = await readFile(join(LOCAL_ROOT, 'content', path), 'utf8')
      return { text, etag: etagOf(text) }
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
      throw e
    }
  },
  async write(path, text) {
    assertSafePath(path)
    const file = join(LOCAL_ROOT, 'content', path)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, text, 'utf8')
    return { etag: etagOf(text) }
  },
  async remove(path) {
    assertSafePath(path)
    await rm(join(LOCAL_ROOT, 'content', path), { force: true })
  },
  async list() {
    const base = join(LOCAL_ROOT, 'content')
    const files = await readdir(base, { recursive: true }).catch(() => [] as string[])
    const out: { path: string; etag: string }[] = []
    for (const f of files.filter((f) => f.endsWith('.md'))) {
      const text = await readFile(join(base, f), 'utf8')
      out.push({ path: relative(base, join(base, f)).split(sep).join('/'), etag: etagOf(text) })
    }
    return out
  },
}

// Token upload local: HMAC(bucket/path + hạn) bằng BETTER_AUTH_SECRET, hạn 10 phút.
function secret() {
  const s = process.env.BETTER_AUTH_SECRET
  if (!s) throw new Error('BETTER_AUTH_SECRET is missing')
  return s
}
const sign = (bucket: Bucket, path: string, exp: number) =>
  createHmac('sha256', secret()).update(`${bucket}/${path}:${exp}`).digest('base64url')

export function verifyLocalUploadToken(bucket: Bucket, path: string, exp: number, token: string): boolean {
  if (!Number.isFinite(exp) || exp < Date.now()) return false
  const a = Buffer.from(sign(bucket, path, exp))
  const b = Buffer.from(token)
  return a.length === b.length && timingSafeEqual(a, b)
}

export const localFileStore: FileStore = {
  async createUploadUrl(bucket, path) {
    assertSafePath(path)
    const exp = Date.now() + 10 * 60 * 1000
    const q = new URLSearchParams({ exp: String(exp), token: sign(bucket, path, exp) })
    return { url: `/api/local-files/${bucket}/${path}?${q}`, headers: {} }
  },
  async stat(bucket, path) {
    try {
      return { size: (await stat(localFilePath(bucket, path))).size }
    } catch {
      return null
    }
  },
  async remove(bucket, path) {
    await rm(localFilePath(bucket, path), { force: true })
  },
  async url(bucket, path) {
    assertSafePath(path)
    // Route /api/local-files: bucket private yêu cầu owner.
    return `/api/local-files/${bucket}/${path}`
  },
}
