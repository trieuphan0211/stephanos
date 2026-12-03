// Sao lưu toàn bộ Stephanos thành stephanos-backup-yyyy-mm-dd.zip ở thư mục gốc (đã gitignore *.zip):
//   db.sql             pg_dump của DATABASE_URL (schema + dữ liệu)
//   storage/<bucket>/  mọi file của 3 bucket (content, uploads-public, uploads-private) hoặc .local-content
//
//   npm run backup                 # ghi vào ./stephanos-backup-<ngày>.zip
//   npm run backup -- D:/Backups   # ghi vào thư mục khác
//
// pg_dump: tìm trong PATH, hoặc đặt PG_DUMP=<đường dẫn pg_dump>. Bản pg_dump phải >= bản Postgres của server.
// File zip chứa CẢ dữ liệu private: cất ở nơi an toàn, đừng đưa lên chỗ công khai.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, relative, sep } from 'node:path'
import { crc32, deflateRawSync } from 'node:zlib'

try {
  process.loadEnvFile('.env.local')
} catch {}

const { BUCKETS, supabaseAdmin } = await import('../lib/storage/supabase')
const { storageDriver } = await import('../lib/storage')
const { LOCAL_ROOT } = await import('../lib/storage/local')

const day = new Date().toISOString().slice(0, 10)
const outDir = process.argv[2] ?? '.'
const outFile = join(outDir, `stephanos-backup-${day}.zip`)
const files: { name: string; data: Buffer }[] = []

// ── 1. Database ──────────────────────────────────────────────────────────────
function findPgDump(): string {
  if (process.env.PG_DUMP) return process.env.PG_DUMP
  const inPath = spawnSync('pg_dump', ['--version'], { encoding: 'utf8' })
  if (inPath.status === 0) return 'pg_dump'
  // Windows: lấy bản mới nhất trong Program Files.
  const base = 'C:/Program Files/PostgreSQL'
  for (const v of ['19', '18', '17', '16']) if (existsSync(`${base}/${v}/bin/pg_dump.exe`)) return `${base}/${v}/bin/pg_dump.exe`
  throw new Error('Không tìm thấy pg_dump. Cài PostgreSQL client hoặc đặt PG_DUMP=<đường dẫn>.')
}

const dbUrl = process.env.DATABASE_URL
if (!dbUrl) throw new Error('Thiếu DATABASE_URL')
// Neon: pg_dump nên đi qua kết nối trực tiếp, không qua pooler (PgBouncer).
const dumpUrl = dbUrl.replace(/-pooler\.([^/]*neon\.tech)/, '.$1')
const tmp = await mkdtemp(join(tmpdir(), 'stephanos-backup-'))
try {
  const sqlFile = join(tmp, 'db.sql')
  const pgDump = findPgDump()
  console.log(`• pg_dump (${pgDump})`)
  const r = spawnSync(pgDump, ['--no-owner', '--no-privileges', '--file', sqlFile, '--dbname', dumpUrl], { encoding: 'utf8' })
  if (r.status !== 0) throw new Error(`pg_dump lỗi:\n${r.stderr || r.error}`)
  files.push({ name: 'db.sql', data: await readFile(sqlFile) })
} finally {
  await rm(tmp, { recursive: true, force: true })
}

// ── 2. Storage ───────────────────────────────────────────────────────────────
async function supabaseFiles(bucket: string, prefix = ''): Promise<string[]> {
  const out: string[] = []
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabaseAdmin().storage.from(bucket).list(prefix, { limit: 1000, offset })
    if (error) throw new Error(`Liệt kê ${bucket}/${prefix}: ${error.message}`)
    for (const item of data) {
      const path = prefix ? `${prefix}/${item.name}` : item.name
      // Thư mục không có id; file giữ chỗ ".emptyFolderPlaceholder" thì bỏ qua.
      if (item.id === null) out.push(...(await supabaseFiles(bucket, path)))
      else if (item.name !== '.emptyFolderPlaceholder') out.push(path)
    }
    if (data.length < 1000) return out
  }
}

async function walk(dir: string): Promise<string[]> {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    out.push(...(e.isDirectory() ? await walk(p) : [p]))
  }
  return out
}

if (storageDriver() === 'supabase') {
  for (const bucket of Object.keys(BUCKETS)) {
    const paths = await supabaseFiles(bucket)
    console.log(`• ${bucket}: ${paths.length} file`)
    for (const path of paths) {
      const { data, error } = await supabaseAdmin().storage.from(bucket).download(path)
      if (error) throw new Error(`Tải ${bucket}/${path}: ${error.message}`)
      files.push({ name: `storage/${bucket}/${path}`, data: Buffer.from(await data.arrayBuffer()) })
    }
  }
} else {
  const paths = await walk(LOCAL_ROOT)
  console.log(`• .local-content: ${paths.length} file`)
  for (const p of paths) files.push({ name: `storage/local/${relative(LOCAL_ROOT, p).split(sep).join('/')}`, data: await readFile(p) })
}

// ── 3. Nén zip (định dạng ZIP chuẩn, deflate; không cần thư viện ngoài) ───────
function zip(entries: { name: string; data: Buffer }[]): Buffer {
  const parts: Buffer[] = []
  const central: Buffer[] = []
  let offset = 0
  const now = new Date()
  const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)
  const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()
  for (const e of entries) {
    const name = Buffer.from(e.name, 'utf8')
    const packed = deflateRawSync(e.data)
    const crc = crc32(e.data)
    const head = Buffer.alloc(30)
    head.writeUInt32LE(0x04034b50, 0)
    head.writeUInt16LE(20, 4)
    head.writeUInt16LE(0x0800, 6) // tên file UTF-8
    head.writeUInt16LE(8, 8) // deflate
    head.writeUInt16LE(dosTime, 10)
    head.writeUInt16LE(dosDate, 12)
    head.writeUInt32LE(crc, 14)
    head.writeUInt32LE(packed.length, 18)
    head.writeUInt32LE(e.data.length, 22)
    head.writeUInt16LE(name.length, 26)
    const dir = Buffer.alloc(46)
    dir.writeUInt32LE(0x02014b50, 0)
    dir.writeUInt16LE(20, 4)
    dir.writeUInt16LE(20, 6)
    dir.writeUInt16LE(0x0800, 8)
    dir.writeUInt16LE(8, 10)
    dir.writeUInt16LE(dosTime, 12)
    dir.writeUInt16LE(dosDate, 14)
    dir.writeUInt32LE(crc, 16)
    dir.writeUInt32LE(packed.length, 20)
    dir.writeUInt32LE(e.data.length, 24)
    dir.writeUInt16LE(name.length, 28)
    dir.writeUInt32LE(offset, 42)
    parts.push(head, name, packed)
    central.push(dir, name)
    offset += head.length + name.length + packed.length
  }
  const centralBuf = Buffer.concat(central)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(entries.length, 8)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(centralBuf.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...parts, centralBuf, end])
}

const out = zip(files)
await writeFile(outFile, out)
console.log(`✓ ${outFile} (${files.length} file, ${(out.length / 1024 / 1024).toFixed(2)} MB). File chứa cả dữ liệu private: cất nơi an toàn.`)
process.exit(0)
