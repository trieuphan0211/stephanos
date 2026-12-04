import type { z } from 'zod'
import { stringify, parse } from 'yaml'

// Sinh mô tả form từ Zod schema của collection (Zod 4).
// Kiểu đơn giản → input tương ứng; kiểu phức tạp (record, mảng object) → ô YAML.

export type FieldKind = 'image' | 'text' | 'textarea' | 'number' | 'date' | 'url' | 'select' | 'checkbox' | 'list' | 'yaml'
export type FieldSpec = {
  name: string
  kind: FieldKind
  required: boolean
  options?: string[]
  min?: number
  max?: number
  integer?: boolean
}

type AnyZod = z.ZodType & { _zod: { def: { type: string; innerType?: AnyZod; element?: AnyZod } } }

/** Trường chứa URL ảnh: form cho chọn tải file lên hoặc dán link. */
const IMAGE = new Set(['image'])
const LONG_TEXT = new Set(['hypothesis', 'description', 'notes', 'bibtex', 'howWeMet', 'caption'])

export function fieldSpecs(schema: z.ZodType): FieldSpec[] {
  const shape = (schema as unknown as { shape: Record<string, AnyZod> }).shape
  return Object.entries(shape).map(([name, field]) => {
    let t = field
    let required = true
    while (t._zod.def.type === 'optional' || t._zod.def.type === 'default') {
      required = false
      t = t._zod.def.innerType!
    }
    const type = t._zod.def.type
    const any = t as unknown as { format?: string; options?: string[]; minValue?: number; maxValue?: number; isInt?: boolean }
    const base = { name, required }
    if (type === 'string') {
      if (any.format === 'date') return { ...base, kind: 'date' }
      if (any.format === 'url') return { ...base, kind: 'url' }
      if (IMAGE.has(name)) return { ...base, kind: 'image' }
      return { ...base, kind: LONG_TEXT.has(name) ? 'textarea' : 'text' }
    }
    if (type === 'number')
      return {
        ...base,
        kind: 'number',
        min: Number.isFinite(any.minValue) ? any.minValue : undefined,
        max: Number.isFinite(any.maxValue) ? any.maxValue : undefined,
        integer: any.isInt,
      }
    if (type === 'enum') return { ...base, kind: 'select', options: any.options }
    if (type === 'boolean') return { ...base, kind: 'checkbox' }
    if (type === 'array' && t._zod.def.element?._zod.def.type === 'string') return { ...base, kind: 'list' }
    return { ...base, kind: 'yaml' }
  })
}

/** Giá trị data → chuỗi để điền vào form. */
export function toFormValue(spec: FieldSpec, value: unknown): string {
  if (value === undefined || value === null) return ''
  if (spec.kind === 'list') return (value as string[]).join('\n')
  if (spec.kind === 'yaml') return stringify(value, { lineWidth: 0 }).trimEnd()
  if (spec.kind === 'checkbox') return value ? 'on' : ''
  return String(value)
}

/** Đọc một trường từ FormData về kiểu đúng (Zod validate lại sau). Trả undefined nếu bỏ trống. */
export function fromFormValue(spec: FieldSpec, raw: FormDataEntryValue | null): unknown {
  if (spec.kind === 'checkbox') return raw === 'on'
  const s = typeof raw === 'string' ? raw.replace(/\r\n/g, '\n').trim() : ''
  if (s === '') return undefined
  switch (spec.kind) {
    case 'number':
      return Number(s)
    case 'list':
      return s
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean)
    case 'yaml':
      return parse(s) as unknown
    default:
      return s
  }
}
