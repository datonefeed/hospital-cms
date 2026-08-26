import type { Prisma } from '@prisma/client'

/**
 * Điều kiện một bài viết được HIỂN THỊ công khai:
 *  - Đã đăng (PUBLISHED), HOẶC
 *  - Lên lịch (SCHEDULED) và đã tới giờ (publishedAt <= bây giờ).
 *
 * Nhờ các trang công khai đọc dữ liệu động (force-dynamic), bài lên lịch tự hiện
 * đúng thời điểm mà KHÔNG cần tiến trình chạy nền / cron.
 */
export function publicVisiblePostWhere(): Prisma.PostWhereInput {
  return {
    OR: [{ status: 'PUBLISHED' }, { status: 'SCHEDULED', publishedAt: { lte: new Date() } }],
  }
}
