export const DEFAULT_SETTINGS: Record<string, string> = {
  site_name: 'Bệnh viện Nhi Hải Dương',
  site_slogan: 'Tận tâm chăm sóc - Vì sức khỏe trẻ thơ',
  site_description: '',
  site_logo: '',
  logo_size: '64', // cỡ logo trên header (px), 40–200
  site_favicon: '',
  contact_address: '',
  contact_phone: '1900 1234',
  contact_email: 'lienhe@benhviennhihaiduong.vn',
  google_maps_embed: '',

  primary_color: '#0066cc',
  secondary_color: '#ff6600',
  font_family: 'Be Vietnam Pro',
  border_radius: 'light',

  footer_text: '© 2026 Bệnh viện Nhi Hải Dương. Tất cả quyền được bảo lưu.',
  footer_show_social: 'true',
  footer_show_quicklinks: 'true',
  footer_show_contact: 'true',

  seo_meta_title: '',
  seo_meta_description: '',
  seo_ga_id: '',
  seo_gsc_token: '',
  seo_sitemap_url: '/sitemap.xml',

  social_links: '[]',

  notification_banner: '{}',
  popup_modal: '{}',
}

export const SETTINGS_KEYS = Object.keys(DEFAULT_SETTINGS)

/** "rounded" là giá trị border_radius do bản seed cũ (doc mục 12) ghi, tương đương "round" trong UI hiện tại. */
export function normalizeBorderRadius(value: string) {
  return value === 'rounded' ? 'round' : value
}

export interface SocialLink {
  id: string
  name: string
  icon: string
  url: string
  visible: boolean
}

export const SOCIAL_PLATFORM_DEFAULTS: SocialLink[] = [
  { id: 'facebook', name: 'Facebook', icon: 'f', url: '', visible: false },
  { id: 'youtube', name: 'YouTube', icon: '▶', url: '', visible: false },
  { id: 'zalo', name: 'Zalo', icon: 'Z', url: '', visible: false },
  { id: 'tiktok', name: 'TikTok', icon: '♪', url: '', visible: false },
  { id: 'instagram', name: 'Instagram', icon: '📷', url: '', visible: false },
]

/** Dùng chung bởi Settings admin (social-media-tab.tsx) và chrome công khai (TopBar/Footer). */
export function parseSocialLinks(raw: string): SocialLink[] {
  try {
    const saved: Array<{ id: string; url: string; visible: boolean }> = JSON.parse(raw)
    return SOCIAL_PLATFORM_DEFAULTS.map((platform) => {
      const match = saved.find((s) => s.id === platform.id)
      return match ? { ...platform, url: match.url, visible: match.visible } : platform
    })
  } catch {
    return SOCIAL_PLATFORM_DEFAULTS
  }
}
