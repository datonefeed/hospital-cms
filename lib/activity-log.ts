import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/**
 * Ghi 1 dòng nhật ký hoạt động cho user đang đăng nhập.
 * Best-effort: mọi lỗi (chưa đăng nhập, không lấy được headers, lỗi DB...) đều bị nuốt
 * và chỉ log ra console — ghi log không bao giờ được làm fail action chính đã thành công.
 */
export async function logActivity(action: string) {
  try {
    const session = await auth()
    if (!session?.user?.id) return

    const headerList = await headers()
    const ip = headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ?? headerList.get('x-real-ip') ?? undefined

    await prisma.activityLog.create({
      data: { userId: session.user.id, action, ip },
    })
  } catch (error) {
    console.error('[logActivity] không ghi được nhật ký hoạt động:', error)
  }
}
