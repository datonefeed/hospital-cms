import type { SectionType } from '@/types'
import { getDefaultSectionConfig } from '@/lib/section-defaults'

/**
 * Mẫu trang dựng sẵn cho màn "Tạo trang mới" (/admin/pages).
 * Mỗi template tạo sẵn một loạt Section với config = default (section-defaults) + nội dung mẫu hợp lý,
 * để admin mở thẳng vào Page Builder chỉnh tiếp thay vì tự thêm từng section.
 *
 * Module thuần dữ liệu (không JSX) nên dùng được cả ở client (card chọn template) lẫn server action (createPage).
 * Icon minh hoạ cho card do UI tự map theo `id` (xem pages-list.tsx).
 *
 * Ảnh minh hoạ dùng Unsplash làm PLACEHOLDER TẠM (đã được duyệt) — admin thay bằng ảnh thật của bệnh viện sau.
 * Section tham chiếu dữ liệu thật: team.doctorIds được server điền tự động = bác sĩ featured (xem
 * resolveTemplateSections trong actions/page.actions.ts), news lấy bài PUBLISHED thật.
 */
export interface TemplateSection {
  type: SectionType
  config: Record<string, unknown>
}

export interface PageTemplate {
  id: string
  category: string
  name: string
  description: string
  /** Danh sách tên section hiển thị nhỏ trên card để admin hình dung bố cục. */
  previewSections: string[]
  build: () => TemplateSection[]
}

/** URL ảnh Unsplash (placeholder tạm) với kích thước/crop cụ thể. */
const img = (id: string, w = 1600, h = 700) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`

const HERO_IMG = {
  home: img('1519494026892-80bbd2d6fd0d'),
  homeClassic: img('1512678080530-7760d81faba6'),
  about: img('1586773860418-d37222d8fce3'),
  aboutSimple: img('1519494140681-8b17d830a3e9'),
  services: img('1631815588090-d4bfec5b1ccb'),
  servicesSimple: img('1579684385127-1ef15d508118'),
  contact: img('1516549655169-df83a0774514'),
}

/** Bộ ảnh cơ sở vật chất (placeholder tạm) cho gallery. */
function facilityImages(ids: string[]) {
  return ids.map((id, i) => ({ id: `img-${i + 1}`, url: img(id, 800, 800), alt: 'Hình ảnh cơ sở vật chất' }))
}
const GALLERY_SET = facilityImages([
  '1538108149393-fbbd81895907',
  '1504439468489-c8920d796a29',
  '1631815588090-d4bfec5b1ccb',
  '1551076805-e1869033e561',
  '1571772996211-2f02c9727629',
  '1497366216548-37526070297c',
])

/** Lưới dịch vụ đầy đủ (6 mục) với icon hợp lệ từ lib/icon-map. */
const SERVICES_6 = [
  { id: 'svc-1', icon: 'stethoscope', label: 'Khám tổng quát', link: '', color: '#0066cc' },
  { id: 'svc-2', icon: 'baby', label: 'Nhi khoa', link: '', color: '#0066cc' },
  { id: 'svc-3', icon: 'beaker', label: 'Xét nghiệm', link: '', color: '#0066cc' },
  { id: 'svc-4', icon: 'activity', label: 'Chẩn đoán hình ảnh', link: '', color: '#0066cc' },
  { id: 'svc-5', icon: 'syringe', label: 'Tiêm chủng', link: '', color: '#0066cc' },
  { id: 'svc-6', icon: 'heart-pulse', label: 'Cấp cứu 24/7', link: '', color: '#0066cc' },
]
const SERVICES_3 = SERVICES_6.slice(0, 3)

const STATS_4 = [
  { id: 'stat-1', number: '20+', label: 'Năm kinh nghiệm', icon: 'calendar', color: '#ffffff' },
  { id: 'stat-2', number: '50.000+', label: 'Lượt khám mỗi năm', icon: 'heart-pulse', color: '#ffffff' },
  { id: 'stat-3', number: '200+', label: 'Y bác sĩ & nhân viên', icon: 'users', color: '#ffffff' },
  { id: 'stat-4', number: '15', label: 'Chuyên khoa', icon: 'stethoscope', color: '#ffffff' },
]

const FAQ_3 = [
  {
    id: 'faq-1',
    question: 'Làm thế nào để đặt lịch khám?',
    answer: 'Quý khách có thể đặt lịch qua tổng đài, website hoặc trực tiếp tại quầy tiếp đón của bệnh viện.',
  },
  {
    id: 'faq-2',
    question: 'Bệnh viện làm việc vào những khung giờ nào?',
    answer: 'Vui lòng liên hệ tổng đài hoặc xem mục Liên hệ để biết giờ làm việc chi tiết của từng khoa/phòng.',
  },
  {
    id: 'faq-3',
    question: 'Bệnh viện có tiếp nhận bảo hiểm y tế không?',
    answer: 'Có. Quý khách vui lòng mang theo thẻ BHYT và giấy tờ tùy thân khi đến khám để được hưởng quyền lợi.',
  },
]

/** Gộp config mặc định của loại section với phần override nội dung mẫu. */
function section(type: SectionType, overrides: Record<string, unknown> = {}): TemplateSection {
  return { type, config: { ...getDefaultSectionConfig(type), ...overrides } }
}

/** Hero có ảnh nền + overlay (gradient dẫn xuất trong hero-banner.tsx). */
function heroImage(overrides: Record<string, unknown>): TemplateSection {
  return section('hero', {
    backgroundImage: '',
    overlayColor: '#003366',
    overlayOpacity: 45,
    height: 'lg',
    ...overrides,
  })
}

export const PAGE_TEMPLATES: PageTemplate[] = [
  // ─── Cơ bản ────────────────────────────────
  {
    id: 'blank',
    category: 'Cơ bản',
    name: 'Trang trống',
    description: 'Bắt đầu từ đầu, không có section nào. Tự thêm thành phần trong Page Builder.',
    previewSections: [],
    build: () => [],
  },

  // ─── Trang chủ ─────────────────────────────
  {
    id: 'home-full',
    category: 'Trang chủ',
    name: 'Trang chủ — Đầy đủ',
    description: 'Bố cục trang chủ hoàn chỉnh: banner, dịch vụ, số liệu, đội ngũ, thư viện ảnh và tin tức.',
    previewSections: ['Hero', 'Dịch vụ', 'Số liệu', 'Đội ngũ', 'Thư viện ảnh', 'Tin tức'],
    build: () => [
      heroImage({
        title: 'Chăm sóc sức khỏe tận tâm',
        subtitle: 'Đội ngũ y bác sĩ giàu kinh nghiệm · Trang thiết bị hiện đại · Dịch vụ chuyên nghiệp',
        height: 'full',
        backgroundImage: HERO_IMG.home,
        cta1Label: 'Đặt lịch khám',
        cta1Link: '',
        cta2Label: 'Tìm hiểu thêm',
        cta2Link: '',
      }),
      section('service_grid', { title: 'Dịch vụ nổi bật', columns: 3, items: SERVICES_6 }),
      section('stats', { title: 'Những con số ấn tượng', items: STATS_4 }),
      section('team', { title: 'Đội ngũ bác sĩ', columns: 4, doctorIds: [] }),
      section('gallery', { title: 'Cơ sở vật chất', columns: 3, images: GALLERY_SET }),
      section('news', { title: 'Tin tức & Sự kiện', count: 3, showViewAll: true }),
    ],
  },
  {
    id: 'home-classic',
    category: 'Trang chủ',
    name: 'Trang chủ — Gọn',
    description: 'Trang chủ tinh giản: banner, lưới dịch vụ, tin tức mới và liên hệ.',
    previewSections: ['Hero', 'Dịch vụ', 'Tin tức', 'Liên hệ'],
    build: () => [
      heroImage({
        title: 'Vì sức khỏe cộng đồng',
        subtitle: 'Nơi bạn gửi trọn niềm tin',
        height: 'lg',
        backgroundImage: HERO_IMG.homeClassic,
        cta1Label: 'Đặt lịch khám',
        cta1Link: '',
      }),
      section('service_grid', { title: 'Dịch vụ của chúng tôi', columns: 3, items: SERVICES_6 }),
      section('news', { title: 'Tin tức mới nhất', count: 3, showViewAll: true }),
      section('contact', { title: 'Liên hệ với chúng tôi', showForm: true }),
    ],
  },

  // ─── Giới thiệu ────────────────────────────
  {
    id: 'about',
    category: 'Giới thiệu',
    name: 'Giới thiệu — Đầy đủ',
    description: 'Giới thiệu bệnh viện: banner, lịch sử hình thành, số liệu, đội ngũ và thư viện ảnh.',
    previewSections: ['Hero', 'Lịch sử', 'Số liệu', 'Đội ngũ', 'Thư viện ảnh'],
    build: () => [
      heroImage({
        title: 'Về chúng tôi',
        subtitle: 'Hành trình chăm sóc sức khỏe cộng đồng',
        height: 'md',
        backgroundImage: HERO_IMG.about,
        cta1Label: 'Liên hệ với chúng tôi',
        cta1Link: '',
      }),
      section('text_image', {
        title: 'Lịch sử hình thành',
        content:
          '<p>Được thành lập với sứ mệnh chăm sóc và bảo vệ sức khỏe cộng đồng, chúng tôi đã không ngừng phát triển cả về quy mô lẫn chất lượng chuyên môn qua từng năm.</p><p>Đội ngũ y bác sĩ giàu kinh nghiệm cùng hệ thống trang thiết bị hiện đại là nền tảng cho những dịch vụ y tế tận tâm và đáng tin cậy.</p>',
        image: img('1504439468489-c8920d796a29', 900, 700),
        imagePosition: 'left',
      }),
      section('stats', { title: 'Những con số ấn tượng', items: STATS_4 }),
      section('team', { title: 'Ban lãnh đạo & Đội ngũ chuyên môn', columns: 3, doctorIds: [] }),
      section('gallery', { title: 'Cơ sở vật chất', columns: 3, images: GALLERY_SET }),
    ],
  },
  {
    id: 'about-simple',
    category: 'Giới thiệu',
    name: 'Giới thiệu — Gọn',
    description: 'Giới thiệu ngắn gọn: banner, đôi nét về bệnh viện và đội ngũ.',
    previewSections: ['Hero', 'Giới thiệu', 'Đội ngũ'],
    build: () => [
      heroImage({
        title: 'Về chúng tôi',
        subtitle: 'Tận tâm · Chuyên nghiệp · Đáng tin cậy',
        height: 'md',
        backgroundImage: HERO_IMG.aboutSimple,
        cta1Label: '',
        cta1Link: '',
      }),
      section('text_image', {
        title: 'Đôi nét về chúng tôi',
        content:
          '<p>Với sứ mệnh chăm sóc sức khỏe cộng đồng, chúng tôi mang đến dịch vụ y tế chất lượng cao cùng đội ngũ y bác sĩ tận tâm và trang thiết bị hiện đại.</p>',
        image: img('1586773860418-d37222d8fce3', 900, 700),
        imagePosition: 'right',
      }),
      section('team', { title: 'Đội ngũ chuyên môn', columns: 3, doctorIds: [] }),
    ],
  },

  // ─── Dịch vụ ───────────────────────────────
  {
    id: 'services',
    category: 'Dịch vụ',
    name: 'Dịch vụ — Đầy đủ',
    description: 'Trình bày dịch vụ: banner, lưới dịch vụ, số liệu, câu hỏi thường gặp và liên hệ.',
    previewSections: ['Hero', 'Lưới dịch vụ', 'Số liệu', 'FAQ', 'Liên hệ'],
    build: () => [
      heroImage({
        title: 'Dịch vụ của chúng tôi',
        subtitle: 'Chất lượng · Tận tâm · Chuyên nghiệp',
        height: 'md',
        backgroundImage: HERO_IMG.services,
        cta1Label: 'Đặt lịch khám',
        cta1Link: '',
      }),
      section('service_grid', { title: 'Các dịch vụ nổi bật', columns: 3, items: SERVICES_6 }),
      section('stats', { title: 'Cam kết chất lượng', items: STATS_4 }),
      section('faq', { title: 'Câu hỏi thường gặp', items: FAQ_3 }),
      section('contact', { title: 'Liên hệ đặt dịch vụ', showForm: true }),
    ],
  },
  {
    id: 'services-simple',
    category: 'Dịch vụ',
    name: 'Dịch vụ — Gọn',
    description: 'Danh sách dịch vụ tinh giản: banner, lưới dịch vụ và câu hỏi thường gặp.',
    previewSections: ['Hero', 'Lưới dịch vụ', 'FAQ'],
    build: () => [
      heroImage({
        title: 'Dịch vụ y tế',
        subtitle: 'Đa dạng chuyên khoa, đáp ứng mọi nhu cầu',
        height: 'md',
        backgroundImage: HERO_IMG.servicesSimple,
        cta1Label: 'Đặt lịch khám',
        cta1Link: '',
      }),
      section('service_grid', { title: 'Các dịch vụ', columns: 3, items: SERVICES_6 }),
      section('faq', { title: 'Câu hỏi thường gặp', items: FAQ_3 }),
    ],
  },

  // ─── Liên hệ ───────────────────────────────
  {
    id: 'contact',
    category: 'Liên hệ',
    name: 'Liên hệ',
    description: 'Trang liên hệ: banner nhỏ, thông tin & biểu mẫu liên hệ, thư viện ảnh.',
    previewSections: ['Hero (nhỏ)', 'Liên hệ', 'Thư viện ảnh'],
    build: () => [
      heroImage({
        title: 'Liên hệ với chúng tôi',
        subtitle: 'Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn',
        height: 'sm',
        backgroundImage: HERO_IMG.contact,
        cta1Label: '',
        cta1Link: '',
      }),
      section('contact', { title: 'Thông tin liên hệ', showForm: true }),
      section('gallery', { title: 'Hình ảnh bệnh viện', columns: 3, images: GALLERY_SET.slice(0, 3) }),
    ],
  },
]

/** Thứ tự category hiển thị trong dialog chọn template. */
export const TEMPLATE_CATEGORY_ORDER = ['Cơ bản', 'Trang chủ', 'Giới thiệu', 'Dịch vụ', 'Liên hệ']

export function getTemplateById(id: string | undefined | null): PageTemplate | undefined {
  if (!id) return undefined
  return PAGE_TEMPLATES.find((t) => t.id === id)
}

/** Server-side: trả về danh sách section (type + config) cho template, [] nếu blank/không rõ. */
export function getTemplateSections(id: string | undefined | null): TemplateSection[] {
  return getTemplateById(id)?.build() ?? []
}
