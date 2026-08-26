'use client'

import { usePageBuilder } from '@/contexts/page-builder-context'
import { getDefaultSectionConfig } from '@/lib/section-defaults'
import { HeroEditor } from './editors/hero-editor'
import { HeroSliderEditor } from './editors/hero-slider-editor'
import { TextImageEditor } from './editors/text-image-editor'
import { ServiceGridEditor } from './editors/service-grid-editor'
import { NewsEditor } from './editors/news-editor'
import { NewsTabsEditor } from './editors/news-tabs-editor'
import { GalleryEditor } from './editors/gallery-editor'
import { VideoEditor } from './editors/video-editor'
import { ContactEditor } from './editors/contact-editor'
import { TeamEditor } from './editors/team-editor'
import { FAQEditor } from './editors/faq-editor'
import { StatsEditor } from './editors/stats-editor'
import { PartnersEditor } from './editors/partners-editor'
import { AnnouncementEditor } from './editors/announcement-editor'
import { TestimonialsEditor } from './editors/testimonials-editor'
import { RichTextEditor } from './editors/rich-text-editor'

export function PropertyEditor() {
  const { selectedSectionId, sections, updateSection } = usePageBuilder()

  if (!selectedSectionId) {
    return (
      <div className="w-72 bg-white border-l border-gray-200 flex items-center justify-center">
        <div className="text-center text-gray-400 px-4">
          <p className="text-sm">Chọn thành phần để chỉnh sửa</p>
        </div>
      </div>
    )
  }

  const section = sections.find((s) => s.id === selectedSectionId)
  if (!section) return null

  // section.data có thể thiếu field (config cũ/lỗi) — merge với default chuẩn mục 6 trước khi
  // đưa vào editor, để input luôn có giá trị hợp lệ thay vì undefined.
  const data = { ...getDefaultSectionConfig(section.type), ...section.data }

  const handleChange = (next: Record<string, any>) => {
    updateSection(selectedSectionId, { data: next })
  }

  return (
    <div className="w-72 bg-white border-l border-gray-200 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3">
        <p className="font-semibold text-sm text-gray-900">Thuộc tính</p>
        <p className="text-xs text-gray-500 mt-1">{section.title}</p>
      </div>

      {/* Properties */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {section.type === 'hero' && <HeroEditor data={data as any} onChange={handleChange} />}
        {section.type === 'hero_slider' && <HeroSliderEditor data={data as any} onChange={handleChange} />}
        {section.type === 'text_image' && <TextImageEditor data={data as any} onChange={handleChange} />}
        {section.type === 'service_grid' && <ServiceGridEditor data={data as any} onChange={handleChange} />}
        {section.type === 'news' && <NewsEditor data={data as any} onChange={handleChange} />}
        {section.type === 'news_featured' && <NewsEditor data={data as any} onChange={handleChange} />}
        {section.type === 'news_tabs' && <NewsTabsEditor data={data as any} onChange={handleChange} />}
        {section.type === 'gallery' && <GalleryEditor data={data as any} onChange={handleChange} />}
        {section.type === 'video' && <VideoEditor data={data as any} onChange={handleChange} />}
        {section.type === 'contact' && <ContactEditor data={data as any} onChange={handleChange} />}
        {section.type === 'team' && <TeamEditor data={data as any} onChange={handleChange} />}
        {section.type === 'faq' && <FAQEditor data={data as any} onChange={handleChange} />}
        {section.type === 'stats' && <StatsEditor data={data as any} onChange={handleChange} />}
        {section.type === 'partners' && <PartnersEditor data={data as any} onChange={handleChange} />}
        {section.type === 'announcement' && <AnnouncementEditor data={data as any} onChange={handleChange} />}
        {section.type === 'testimonials' && <TestimonialsEditor data={data as any} onChange={handleChange} />}
        {section.type === 'rich_text' && <RichTextEditor data={data as any} onChange={handleChange} />}
      </div>

      {/* Footer - Help */}
      <div className="border-t border-gray-200 p-3 bg-gray-50 text-xs text-gray-500">
        <p>Thay đổi được tự động lưu trong bản nháp.</p>
      </div>
    </div>
  )
}
