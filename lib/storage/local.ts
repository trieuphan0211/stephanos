import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join, relative, sep } from 'node:path'
import { assertSafePath, type BodyStore, type Bucket, type FileStore } from './types'

// Lưu trên đĩa trong .local-content/ (đã gitignore). Chỉ dành cho dev/offline.
const ROOT = join(process.cwd(), '.local-content')
const etagOf = (text: string) => createHash('sha256').update(text).digest('hex').slice(0, 32)

export const localBodyStore: BodyStore = {
  async read(path) {
    assertSafePath(path)
    try {
      const text = await readFile(join(ROOT, 'content', path), 'utf8')
      return { text, etag: etagOf(text) }
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
      throw e
    }
  },
  async write(path, text) {
    assertSafePath(path)
    const file = join(ROOT, 'content', path)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, text, 'utf8')
    return { etag: etagOf(text) }
  },
  async remove(path) {
    assertSafePath(path)
    await rm(join(ROOT, 'content', path), { force: true })
  },
  async list() {
    const base = join(ROOT, 'content')
    const files = await readdir(base, { recursive: true }).catch(() => [] as string[])
    const out: { path: string; etag: string }[] = []
    for (const f of files.filter((f) => f.endsWith('.md'))) {
      const text = await readFile(join(base, f), 'utf8')
      out.push({ path: relative(base, join(base, f)).split(sep).join('/'), etag: etagOf(text) })
    }
    return out
  },
}

export const localFileStore: FileStore = {
  async put(bucket, path, bytes) {
    assertSafePath(path)
    const file = join(ROOT, 'files', bucket, path)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, bytes)
  },
  async remove(bucket, path) {
    assertSafePath(path)
    await rm(join(ROOT, 'files', bucket, path), { force: true })
  },
  async url(bucket: Bucket, path) {
    assertSafePath(path)
    // Route phục vụ file local sẽ có ở GĐ3 (chỉ khi dev; bucket private yêu cầu đăng nhập).
    return `/api/local-files/${bucket}/${path}`
  },
}
