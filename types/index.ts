// types/index.ts — đồng bộ với prisma/schema.prisma

export type { Role, UserStatus, Status, MediaType, MenuPosition, MenuLinkType } from '@prisma/client'

// ─── PHÂN QUYỀN ─────────────────────────────────
// Khớp với khóa dùng trong prisma/seed.ts (DEFAULT_PERMISSIONS) và User.permissions (Json).
// lib/accounts-data.ts (PERMISSION_MODULES) đã đối chiếu khớp 7 module này ở Phase 4.

export type PermissionModule = 'pages' | 'posts' | 'media' | 'menu' | 'doctors' | 'settings' | 'users'
export type PermissionAction = 'view' | 'create' | 'edit' | 'delete'
export type PermissionsMap = Partial<Record<PermissionModule, PermissionAction[]>>

// ─── SECTION CONFIG (Page Builder) ──────────────

export type HeroConfig = {
  title: string
  subtitle: string
  backgroundImage: string
  overlayColor: string // rgba
  overlayOpacity: number // 0-100
  height: 'sm' | 'md' | 'lg' | 'full'
  cta1Label: string
  cta1Link: string
  cta2Label: string
  cta2Link: string
}

export type ServiceGridConfig = {
  title: string
  columns: 2 | 3 | 4
  items: {
    id: string
    icon: string
    label: string
    link: string
    color: string
    description?: string
  }[]
}

export type TextImageConfig = {
  title: string
  content: string // HTML từ TipTap
  image: string
  imagePosition: 'left' | 'right'
  buttonLabel: string
  buttonLink: string
}

export type NewsConfig = {
  title: string
  count: number
  categoryId: string | null
  showViewAll: boolean
}

export type GalleryConfig = {
  title: string
  columns: 3 | 4
  images: { id: string; url: string; alt: string }[]
}

export type VideoConfig = {
  title: string
  videoUrl: string
  thumbnail: string
  autoplay: boolean
}

export type ContactConfig = {
  title: string
  address: string
  phone: string
  email: string
  workingHours: string
  googleMapsEmbed: string
  showForm: boolean
}

// Đội ngũ bác sĩ — chỉ tham chiếu id, dữ liệu thật lấy từ model Doctor
export type TeamConfig = {
  title: string
  columns: 3 | 4
  doctorIds: string[]
}

export type FAQConfig = {
  title: string
  items: { id: string; question: string; answer: string }[]
}

export type StatsConfig = {
  title: string
  items: {
    id: string
    number: string
    label: string
    icon: string
    color: string
  }[]
}

export type PartnersConfig = {
  title: string
  logos: { id: string; url: string; alt: string; link: string }[]
  autoScroll: boolean
}

export type AnnouncementConfig = {
  text: string
  backgroundColor: string
  textColor: string
  link: string
  visible: boolean
}

// Hero dạng slider/carousel nhiều slide (banner đầu trang có nút prev/next + dots)
export type HeroSliderConfig = {
  slides: {
    id: string
    title: string
    subtitle: string
    image: string
    ctaLabel: string
    ctaLink: string
  }[]
  height: 'sm' | 'md' | 'lg' | 'full'
  // cover: cắt lấp đầy khung (mặc định). contain: hiện ĐỦ ảnh, không cắt (hợp cho banner có sẵn chữ/logo).
  fit?: 'cover' | 'contain'
  overlayColor: string
  overlayOpacity: number
  autoplay: boolean
  interval: number // giây giữa các slide khi autoplay
}

// Tin tức dạng tab theo chuyên mục — mỗi tab lấy bài PUBLISHED của một chuyên mục
export type NewsTabsConfig = {
  title: string
  countPerTab: number
  tabs: { id: string; label: string; categoryId: string | null }[]
}

// Lời cảm ơn / thư tri ân — trích dẫn của bệnh nhân, người nhà
export type TestimonialsConfig = {
  title: string
  columns: 2 | 3
  items: { id: string; quote: string; author: string; role: string; avatar: string }[]
}

// Bài viết dài full-width (HTML) — dùng cho trang giới thiệu khoa/phòng
export type RichTextConfig = {
  title: string
  content: string
}

export type SectionType =
  | 'hero'
  | 'hero_slider'
  | 'service_grid'
  | 'text_image'
  | 'news'
  | 'news_tabs'
  | 'news_featured'
  | 'gallery'
  | 'video'
  | 'contact'
  | 'team'
  | 'faq'
  | 'stats'
  | 'partners'
  | 'announcement'
  | 'testimonials'
  | 'rich_text'

export type SectionConfig =
  | HeroConfig
  | HeroSliderConfig
  | ServiceGridConfig
  | TextImageConfig
  | NewsConfig
  | NewsTabsConfig
  | GalleryConfig
  | VideoConfig
  | ContactConfig
  | TeamConfig
  | FAQConfig
  | StatsConfig
  | PartnersConfig
  | AnnouncementConfig
  | TestimonialsConfig
  | RichTextConfig

export type Section = {
  id: string
  type: SectionType
  order: number
  visible: boolean
  config: SectionConfig
}
