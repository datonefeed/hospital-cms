import { getSettings } from '@/actions/setting.actions'
import { normalizeBorderRadius } from '@/lib/settings-keys'

/** Chỉ nhận giá trị màu an toàn (hex/rgb/hsl) để tránh chèn CSS lạ. */
function safeColor(value: string | undefined, fallback: string): string {
  const v = (value ?? '').trim()
  if (/^#[0-9a-fA-F]{3,8}$/.test(v)) return v
  if (/^(rgb|hsl)a?\([\d\s.,%/]+\)$/.test(v)) return v
  return fallback
}

// Font name (Cài đặt) → biến CSS do next/font tạo (khai báo ở app/layout.tsx).
const FONT_VARS: Record<string, string> = {
  Roboto: 'var(--font-roboto)',
  'Open Sans': 'var(--font-open-sans)',
  'Be Vietnam Pro': 'var(--font-be-vietnam)',
  Montserrat: 'var(--font-montserrat)',
}

// Bo góc (square/light/round) → giá trị --radius (mọi rounded-* suy ra từ đây; rounded-full không đổi).
const RADIUS: Record<string, string> = {
  square: '0rem',
  light: '0.3rem',
  round: '0.85rem',
}

/**
 * Tiêm biến CSS Giao diện từ Cài đặt (admin: Cài đặt → Giao diện) đè lên globals.css:
 * màu chủ đạo (--primary), màu phụ (--accent), font chữ (--font-sans), bo góc (--radius).
 */
export async function ThemeStyle() {
  const s = await getSettings(['primary_color', 'secondary_color', 'font_family', 'border_radius'])
  const primary = safeColor(s.primary_color, '#0066cc')
  const accent = safeColor(s.secondary_color, '#ff9900')
  const font = FONT_VARS[(s.font_family ?? '').trim()]
  const radius = RADIUS[normalizeBorderRadius((s.border_radius ?? '').trim())]

  const decls = [
    `--primary:${primary}`,
    `--accent:${accent}`,
    `--ring:${primary}`,
    `--sidebar-primary:${primary}`,
    `--sidebar-accent:${accent}`,
    font ? `--font-sans:${font}, ui-sans-serif, system-ui, sans-serif` : '',
    radius ? `--radius:${radius}` : '',
  ].filter(Boolean)

  return <style dangerouslySetInnerHTML={{ __html: `:root{${decls.join(';')};}` }} />
}
