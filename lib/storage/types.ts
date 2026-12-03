/** Nơi lưu file .md (thân bài + frontmatter). Bản cài đặt: local (dev) hoặc supabase. */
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
  /** URL ký sẵn để trình duyệt PUT file thẳng lên storage (không đi qua giới hạn body của Vercel). */
  createUploadUrl(bucket: Bucket, path: string): Promise<{ url: string; headers: Record<string, string> }>
  /** Kiểm tra file đã lên chưa (sau khi upload) và lấy kích thước. */
  stat(bucket: Bucket, path: string): Promise<{ size: number } | null>
  remove(bucket: Bucket, path: string): Promise<void>
  /** URL xem file. Bucket public → URL cố định; private → link có hạn (chỉ cấp cho owner). */
  url(bucket: Bucket, path: string, opts?: { expiresIn?: number }): Promise<string>
}

/** Đường dẫn file .md của entry trong bucket `content`. */
export const bodyPathOf = (collection: string, slug: string) => `${collection}/${slug}.md`

const SAFE_PATH = /^[a-z0-9][a-z0-9-]*(\/[a-z0-9][a-z0-9._-]*)+$/

/** Chặn path traversal ("..", đường dẫn tuyệt đối, ký tự lạ). */
export function assertSafePath(path: string): void {
  if (!SAFE_PATH.test(path) || path.includes('..')) throw new Error(`Đường dẫn không hợp lệ: ${path}`)
}
