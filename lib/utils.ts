import { createCn } from 'cn/config'

// cn: gộp class + giải xung đột Tailwind (gói `cn` của shadcn, thay clsx + tailwind-merge).
// Khai báo các cỡ chữ tự đặt tên của dự án để `text-title` không bị hiểu nhầm là màu chữ
// (và bị xoá khi gộp với `text-foreground`).
export const cn = createCn({
  extend: {
    classGroups: {
      'font-size': [{ text: ['md', 'prose', 'lead', 'title', 'section', 'display-s', 'display', 'hero'] }],
    },
  },
})
