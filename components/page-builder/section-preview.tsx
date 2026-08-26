'use client'

import { Users, Newspaper } from 'lucide-react'
import type { Section } from '@/contexts/page-builder-context'
import { getDefaultSectionConfig } from '@/lib/section-defaults'
import { HeroBanner } from '@/components/landing/sections/hero-banner'
import { HeroSlider } from '@/components/landing/sections/hero-slider'
import { ServiceGrid } from '@/components/landing/sections/service-grid'
import { TextImage } from '@/components/landing/sections/text-image'
import { Gallery } from '@/components/landing/sections/gallery'
import { VideoSection } from '@/components/landing/sections/video-section'
import { ContactMap } from '@/components/landing/sections/contact-map'
import { FAQ } from '@/components/landing/sections/faq'
import { Stats } from '@/components/landing/sections/stats'
import { Partners } from '@/components/landing/sections/partners'
import { AnnouncementBanner } from '@/components/landing/sections/announcement-banner'
import { Testimonials } from '@/components/landing/sections/testimonials'
import { RichText } from '@/components/landing/sections/rich-text'

/**
 * Preview thật của section ngay trong Page Builder (thay vì ô trống "Chỉnh sửa bên phải").
 * Dùng lại chính các component trình bày ở trang public → WYSIWYG. Thu nhỏ bằng `zoom` để gọn,
 * `pointer-events-none` để click vào preview vẫn chọn section (không bấm trúng link/nút bên trong).
 *
 * team & news phụ thuộc dữ liệu DB (bác sĩ / bài viết) không có sẵn trong builder → hiển thị
 * placeholder mô tả thay vì render rỗng (2 component đó trả null khi mảng rỗng).
 */
function normalize(section: Section): Record<string, any> {
  return { ...getDefaultSectionConfig(section.type), ...(section.data ?? {}) }
}

function DataPlaceholder({ icon: Icon, label, hint }: { icon: typeof Users; label: string; hint: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 bg-white py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon size={24} />
      </div>
      <p className="font-semibold text-foreground">{label}</p>
      <p className="max-w-xs text-xs text-muted-foreground">{hint}</p>
    </div>
  )
}

function renderSection(section: Section) {
  const cfg = normalize(section) as any
  switch (section.type) {
    case 'hero':
      return <HeroBanner config={cfg} />
    case 'hero_slider':
      return <HeroSlider config={cfg} />
    case 'service_grid':
      return <ServiceGrid config={cfg} />
    case 'text_image':
      return <TextImage config={cfg} />
    case 'gallery':
      return <Gallery config={cfg} />
    case 'video':
      return <VideoSection config={cfg} />
    case 'contact':
      return <ContactMap config={cfg} />
    case 'faq':
      return <FAQ config={cfg} />
    case 'stats':
      return <Stats config={cfg} />
    case 'partners':
      return <Partners config={cfg} />
    case 'announcement':
      return <AnnouncementBanner config={cfg} />
    case 'testimonials':
      return <Testimonials config={cfg} />
    case 'rich_text':
      return <RichText config={cfg} />
    case 'news_tabs': {
      const tabCount = Array.isArray(cfg.tabs) ? cfg.tabs.length : 0
      return (
        <DataPlaceholder
          icon={Newspaper}
          label={cfg.title || 'Tin tức - Sự kiện'}
          hint={`Hiển thị ${tabCount} tab chuyên mục, mỗi tab ${cfg.countPerTab || 4} bài mới nhất khi trang public hoạt động.`}
        />
      )
    }
    case 'team': {
      const count = Array.isArray(cfg.doctorIds) ? cfg.doctorIds.length : 0
      return (
        <DataPlaceholder
          icon={Users}
          label={cfg.title || 'Đội ngũ bác sĩ'}
          hint={
            count > 0
              ? `Hiển thị ${count} bác sĩ đã chọn khi xuất bản.`
              : 'Chưa chọn bác sĩ — mặc định lấy bác sĩ nổi bật (featured). Ẩn nếu chưa có.'
          }
        />
      )
    }
    case 'news': {
      const count = typeof cfg.count === 'number' ? cfg.count : 3
      return (
        <DataPlaceholder
          icon={Newspaper}
          label={cfg.title || 'Tin tức'}
          hint={`Hiển thị ${count} bài viết mới nhất (đã xuất bản) khi trang public hoạt động.`}
        />
      )
    }
    case 'news_featured': {
      const count = typeof cfg.count === 'number' ? cfg.count : 5
      return (
        <DataPlaceholder
          icon={Newspaper}
          label={cfg.title || 'Tin nổi bật'}
          hint={`1 bài lớn + ${Math.max(0, count - 1)} bài danh sách (bài ghim/mới nhất) khi trang public hoạt động.`}
        />
      )
    }
    default:
      return null
  }
}

export function SectionPreview({ section }: { section: Section }) {
  // team/news là placeholder gọn — không cần thu nhỏ. Còn lại thu nhỏ để gọn trong canvas.
  const isPlaceholder =
    section.type === 'team' || section.type === 'news' || section.type === 'news_tabs' || section.type === 'news_featured'
  const content = renderSection(section)
  if (!content) {
    return (
      <div className="flex items-center justify-center bg-white py-10 text-center text-sm text-muted-foreground">
        Không có preview cho loại này
      </div>
    )
  }
  if (isPlaceholder) {
    return <div className="pointer-events-none select-none">{content}</div>
  }
  return (
    <div className="pointer-events-none select-none overflow-hidden bg-white" style={{ zoom: 0.6 }}>
      {content}
    </div>
  )
}
