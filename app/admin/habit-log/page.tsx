import { redirect } from 'next/navigation'

// Log thói quen đã chuyển sang sổ tay riêng (/me): admin chỉ còn quản trị nội dung public.
export default function OldHabitLog() {
  redirect('/me/habit-log')
}
