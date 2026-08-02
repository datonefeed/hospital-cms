import { headers } from 'next/headers'
import { getSettings } from '@/actions/setting.actions'

/**
 * URL gốc của site để Next.js chuyển ảnh og:image (đường dẫn /uploads/...) thành URL TUYỆT ĐỐI.
 * Facebook/Zalo chỉ đọc được og:image khi là URL tuyệt đối. Lấy theo host thật của request
 * (crawler gọi vào domain nào thì dùng domain đó) — không cần cấu hình cứng.
 */
export async function siteMetadataBase(): Promise<URL | undefined> {
  try {
    const h = await headers()
    const host = h.get('host')
    if (!host) {
      return process.env.NEXT_PUBLIC_APP_URL ? new URL(process.env.NEXT_PUBLIC_APP_URL) : undefined
    }
    const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https')
    return new URL(`${proto}://${host}`)
  } catch {
    return undefined
  }
}

/** Ảnh xem trước khi chia sẻ (og:image). Dùng logo site nếu có. */
export async function shareImage(): Promise<string | undefined> {
  const s = await getSettings(['site_logo'])
  return s.site_logo?.trim() || undefined
}
