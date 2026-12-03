import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { NextResponse } from 'next/server'
import { getOwner } from '@/lib/auth/server'
import { storageDriver } from '@/lib/storage'
import { localFilePath, verifyLocalUploadToken } from '@/lib/storage/local'
import type { Bucket } from '@/lib/storage/types'

// Chỉ hoạt động khi STORAGE_DRIVER=local (dev). Với supabase, route này luôn 404.

const MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
}
const MAX = 50 * 1024 * 1024
const nf = () => new NextResponse('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })

async function resolve(ctx: RouteContext<'/api/local-files/[bucket]/[...path]'>) {
  if (storageDriver() !== 'local') return null
  const { bucket, path } = await ctx.params
  if (bucket !== 'public' && bucket !== 'private') return null
  const p = path.join('/')
  try {
    return { bucket: bucket as Bucket, path: p, file: localFilePath(bucket, p) }
  } catch {
    return null // path không an toàn
  }
}

export async function GET(_req: Request, ctx: RouteContext<'/api/local-files/[bucket]/[...path]'>) {
  const r = await resolve(ctx)
  if (!r) return nf()
  if (r.bucket === 'private' && !(await getOwner())) return nf()
  try {
    const data = await readFile(r.file)
    const ext = r.path.split('.').pop()?.toLowerCase() ?? ''
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': MIME[ext] ?? 'application/octet-stream',
        'Cache-Control': r.bucket === 'private' ? 'private, no-store' : 'public, max-age=300',
        'X-Content-Type-Options': 'nosniff',
        // SVG có thể chứa script: ép tải về thay vì render cùng origin.
        ...(ext === 'svg' ? { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } : {}),
      },
    })
  } catch {
    return nf()
  }
}

export async function PUT(req: Request, ctx: RouteContext<'/api/local-files/[bucket]/[...path]'>) {
  const r = await resolve(ctx)
  if (!r) return nf()
  const url = new URL(req.url)
  const ok = verifyLocalUploadToken(r.bucket, r.path, Number(url.searchParams.get('exp')), url.searchParams.get('token') ?? '')
  if (!ok) return new NextResponse('Forbidden', { status: 403 })
  const body = new Uint8Array(await req.arrayBuffer())
  if (body.byteLength === 0 || body.byteLength > MAX) return new NextResponse('Payload too large', { status: 413 })
  await mkdir(dirname(r.file), { recursive: true })
  await writeFile(r.file, body)
  return new NextResponse(null, { status: 200 })
}
