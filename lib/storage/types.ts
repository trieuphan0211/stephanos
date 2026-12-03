/** Nơi lưu file .md (thân bài + frontmatter). Bản cài đặt: local (dev) hoặc supabase (GĐ3). */
export interface BodyStore {
  read(path: string): Promise<{ text: string; etag: string } | null>
  write(path: string, text: string): Promise<{ etag: string }>
  remove(path: string): Promise<void>
  /** Liệt kê mọi file .md kèm etag (dùng cho đồng bộ). */
  list(): Promise<{ path: string; etag: string }[]>
}

export type Bucket = 'public' | 'private'

/** Nơi lưu file tải lên (ảnh, PDF, chứng chỉ). */
export interface FileStore {
  put(bucket: Bucket, path: string, bytes: Uint8Array, mime: string): Promise<void>
  remove(bucket: Bucket, path: string): Promise<void>
  /** URL để xem file. Bucket private → link có hạn (chỉ cấp cho owner). */
  url(bucket: Bucket, path: string, opts?: { expiresIn?: number }): Promise<string>
}

/** Đường dẫn file .md của entry trong bucket `content`. */
export const bodyPathOf = (collection: string, slug: string) => `${collection}/${slug}.md`

const SAFE_PATH = /^[a-z0-9][a-z0-9-]*(\/[a-z0-9][a-z0-9._-]*)+$/

/** Chặn path traversal ("..", đường dẫn tuyệt đối, ký tự lạ). */
export function assertSafePath(path: string): void {
  if (!SAFE_PATH.test(path) || path.includes('..')) throw new Error(`Đường dẫn không hợp lệ: ${path}`)
}
