'use client'

import { ThemeProvider as NextThemes } from 'next-themes'

// Chế độ sáng/tối (next-themes): gắn class "dark" lên <html>. Mặc định tối (nền xanh đêm của Stephanos).
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemes attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      {children}
    </NextThemes>
  )
}
