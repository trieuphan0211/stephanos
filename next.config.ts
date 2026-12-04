import type { NextConfig } from 'next'

// Ảnh công khai trên Supabase (bucket uploads-public) được tối ưu qua next/image.
const supabaseHost = (() => {
  try {
    return process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).hostname : undefined
  } catch {
    return undefined
  }
})()

const nextConfig: NextConfig = {
  // Cache Components: dữ liệu mặc định là động; trang public tự chọn cache bằng "use cache".
  // Dữ liệu của owner (private) KHÔNG BAO GIỜ đi qua hàm có "use cache".
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
  // Tailwind CSS v4 qua loader của Turbopack (theo tài liệu Next 16).
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'] },
    },
  },
  images: {
    remotePatterns: [
      ...(supabaseHost ? [{ protocol: 'https' as const, hostname: supabaseHost, pathname: '/storage/v1/object/public/uploads-public/**' }] : []),
      // Ảnh đại diện GitHub (mặc định cho avatar trong hồ sơ).
      { protocol: 'https', hostname: 'avatars.githubusercontent.com', pathname: '/u/**' },
    ],
  },
}

export default nextConfig
