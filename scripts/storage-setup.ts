// Tạo 3 bucket trên Supabase Storage (idempotent). Chạy: npm run storage:setup
// content  (private): file .md của entries
// public   (public) : ảnh/PDF công khai
// private  (private): chứng chỉ, file riêng tư — chỉ mở qua signed URL cấp cho owner
try {
  process.loadEnvFile('.env.local')
} catch {}

const { supabaseAdmin, BUCKETS } = await import('../lib/storage/supabase')
const sb = supabaseAdmin()

for (const [id, opts] of Object.entries(BUCKETS)) {
  const existing = await sb.storage.getBucket(id)
  if (existing.data) {
    if (existing.data.public !== opts.public) {
      const r = await sb.storage.updateBucket(id, { public: opts.public })
      if (r.error) throw r.error
      console.log(`↻ ${id}: đã sửa public=${opts.public}`)
    } else console.log(`✓ ${id} (đã có, public=${opts.public})`)
    continue
  }
  const r = await sb.storage.createBucket(id, {
    public: opts.public,
    fileSizeLimit: '50MB',
    allowedMimeTypes: id === 'content' ? ['text/markdown'] : ['image/*', 'application/pdf'],
  })
  if (r.error) throw r.error
  console.log(`+ ${id} (public=${opts.public})`)
}

// Kiểm tra: bucket private không đọc được qua URL công khai.
const probe = `${process.env.SUPABASE_URL}/storage/v1/object/public/content/__probe__.md`
const res = await fetch(probe)
console.log(res.status === 400 || res.status === 404 ? '✓ content không truy cập công khai được' : `⚠ content trả ${res.status}`)

export {}
