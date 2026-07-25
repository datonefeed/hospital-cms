import { getSettings } from '@/actions/setting.actions'

/** Chỉ nhận giá trị màu an toàn (hex/rgb/hsl) để tránh chèn CSS lạ. */
function safeColor(value: string | undefined, fallback: string): string {
  const v = (value ?? '').trim()
  if (/^#[0-9a-fA-F]{3,8}$/.test(v)) return v
  if (/^(rgb|hsl)a?\([\d\s.,%/]+\)$/.test(v)) return v
  return fallback
}

/**
 * Tiêm biến CSS màu chủ đạo/màu phụ từ Cài đặt (admin: Cài đặt → Giao diện) đè lên
 * biến mặc định trong globals.css. Nhờ đó đổi màu trong admin là đổi màu toàn site.
 * - primary_color  → --primary (nút chính, liên kết, tiêu đề nhấn...)
 * - secondary_color → --accent (nút CTA, điểm nhấn màu cam)
 */
export async function ThemeStyle() {
  const s = await getSettings(['primary_color', 'secondary_color'])
  const primary = safeColor(s.primary_color, '#0066cc')
  const accent = safeColor(s.secondary_color, '#ff9900')
  const css =
    `:root{--primary:${primary};--accent:${accent};--ring:${primary};` +
    `--sidebar-primary:${primary};--sidebar-accent:${accent};}`
  return <style dangerouslySetInnerHTML={{ __html: css }} />
}
