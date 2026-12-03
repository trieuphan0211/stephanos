import type { CollectionName } from '@/lib/schemas/collections'

// Một câu giới thiệu dưới tiêu đề trang danh sách: nói collection chứa gì (mô tả cấu trúc, không phải số liệu).
export const COLLECTION_INTRO: Partial<Record<CollectionName, string>> = {
  projects: 'Những gì tôi đang và đã xây, kèm công nghệ và trạng thái.',
  papers: 'Ghi chú đọc paper: tóm tắt, ý tưởng chính, điểm hay và chưa ổn.',
  experiments: 'Nhật ký thí nghiệm: giả thuyết, cấu hình, kết quả và kết luận.',
  concepts: 'Các khái niệm học máy, giải thích ngắn kèm công thức.',
  learning: 'Khóa học, sách giáo trình và tiến độ học.',
  blog: 'Bài viết dài về những gì tôi học được.',
  goals: 'Mục tiêu theo năm, đo bằng các kết quả cụ thể.',
  books: 'Sách đã đọc và đang đọc, kèm cảm nhận.',
  media: 'Phim, podcast, video đáng nhớ.',
  travel: 'Những chuyến đi và điều còn đọng lại.',
  bookmarks: 'Đường dẫn đáng giữ, xếp theo chủ đề.',
  quotes: 'Những câu muốn nhớ, ghi rõ người nói.',
  timeline: 'Các mốc đáng nhớ, theo thời gian.',
  achievements: 'Chứng chỉ, giải thưởng và cột mốc.',
}
