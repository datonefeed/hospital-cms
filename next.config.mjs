/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  // Lưới an toàn: cho phép Server Action nhận payload lớn hơn 1MB mặc định
  // (bài viết dài / dữ liệu cũ còn ảnh base64). Ảnh nay đã upload thành URL nên thực tế nhỏ.
  experimental: {
    serverActions: {
      bodySizeLimit: '8mb',
    },
  },
}

export default nextConfig
