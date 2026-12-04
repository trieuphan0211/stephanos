import { z } from 'zod'

// Email và số điện thoại liên hệ (công khai trên /about, do chủ sổ tay chọn đưa lên).
// Không có trường nào cho địa chỉ, giấy tờ tùy thân hay tài khoản ngân hàng: cố ý.
const period = { start: z.string(), end: z.string().optional() }

export const profileSchema = z.object({
  name: z.string(),
  englishName: z.string(),
  headline: z.string().default(''),
  /** Ảnh đại diện (URL https). Ảnh tự tải lên: dùng link public của /admin/files. */
  avatar: z.url().optional(),
  /** Chỉ ghi thành phố / quốc gia, không ghi địa chỉ. */
  location: z.string().optional(),
  /** Liên hệ công khai trên /about; HTML chỉ chứa bản mã hóa, trình duyệt mới giải ra (bớt bot gom spam). */
  email: z.email().optional(),
  phone: z
    .string()
    .regex(/^\+?[\d ]{8,18}$/, 'Digits and spaces only, e.g. "+84 372 106 260"')
    .optional(),
  bio: z.string().default(''),
  researchInterests: z.array(z.string()).default([]),
  skills: z.array(z.object({ name: z.string(), level: z.enum(['basic', 'intermediate', 'advanced', 'expert']) })).default([]),
  experience: z.array(z.object({ role: z.string(), org: z.string(), ...period, description: z.string().optional() })).default([]),
  education: z.array(z.object({ degree: z.string(), school: z.string(), ...period, note: z.string().optional() })).default([]),
  publications: z
    .array(
      z.object({
        title: z.string(),
        authors: z.array(z.string()).default([]),
        venue: z.string().optional(),
        year: z.number().int(),
        url: z.url().optional(),
      }),
    )
    .default([]),
  goals: z.object({ short: z.array(z.string()).default([]), long: z.array(z.string()).default([]) }).default({
    short: [],
    long: [],
  }),
  socials: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
  cvUrl: z.string().optional(),
  now: z
    .object({
      learning: z.array(z.string()).default([]),
      reading: z.array(z.string()).default([]),
      building: z.array(z.string()).default([]),
      updated: z.string().optional(),
    })
    .default({ learning: [], reading: [], building: [] }),
})

export type Profile = z.infer<typeof profileSchema>

export const SKILL_LEVEL_LABEL: Record<Profile['skills'][number]['level'], string> = {
  basic: 'Basic',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  expert: 'Expert',
}
