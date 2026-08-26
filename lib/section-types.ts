import type { SectionType } from '@/types'

export type { SectionType }

/** Nhãn hiển thị dùng chung giữa SectionLibrary (bảng chọn) và PageBuilderContext (khi load section đã lưu, DB chỉ có `type`, không lưu `title`). */
export const SECTION_LABELS: Record<SectionType, string> = {
  hero: 'Hero Banner',
  hero_slider: 'Hero Banner (Slider)',
  text_image: 'Văn bản + Hình ảnh',
  service_grid: 'Grid Tiện ích',
  news: 'Danh sách tin tức',
  news_tabs: 'Tin tức (Tab chuyên mục)',
  news_featured: 'Tin nổi bật (1 lớn + danh sách)',
  gallery: 'Thư viện ảnh',
  video: 'Video',
  contact: 'Biểu mẫu liên hệ',
  team: 'Nhóm thành viên',
  faq: 'Câu hỏi thường gặp',
  stats: 'Thống kê',
  partners: 'Đối tác',
  announcement: 'Thông báo',
  testimonials: 'Lời cảm ơn',
  rich_text: 'Bài viết (Rich text)',
}
