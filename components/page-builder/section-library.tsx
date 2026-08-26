'use client'

import { usePageBuilder } from '@/contexts/page-builder-context'
import { getDefaultSectionConfig } from '@/lib/section-defaults'
import type { SectionType } from '@/types'
import {
  Zap,
  GalleryHorizontal,
  Image,
  Grid3x3,
  FileText,
  LayoutList,
  Images,
  Play,
  Mail,
  Users,
  HelpCircle,
  TrendingUp,
  Link2,
  Bell,
  Quote,
  AlignLeft,
  Star,
} from 'lucide-react'

interface SectionTemplate {
  id: SectionType
  label: string
  icon: React.ReactNode
  description: string
  color: string
}

const SECTION_TEMPLATES: SectionTemplate[] = [
  {
    id: 'hero',
    label: 'Hero Banner',
    icon: <Zap size={20} />,
    description: 'Tiêu đề lớn với CTA',
    color: 'bg-blue-50 hover:bg-blue-100',
  },
  {
    id: 'hero_slider',
    label: 'Hero Banner (Slider)',
    icon: <GalleryHorizontal size={20} />,
    description: 'Banner nhiều slide, tự chạy',
    color: 'bg-blue-50 hover:bg-blue-100',
  },
  {
    id: 'text_image',
    label: 'Văn bản + Hình ảnh',
    icon: <Image size={20} />,
    description: 'Nội dung và ảnh song song',
    color: 'bg-purple-50 hover:bg-purple-100',
  },
  {
    id: 'service_grid',
    label: 'Grid Tiện ích',
    icon: <Grid3x3 size={20} />,
    description: 'Lưới các dịch vụ',
    color: 'bg-green-50 hover:bg-green-100',
  },
  {
    id: 'news',
    label: 'Danh sách tin tức',
    icon: <FileText size={20} />,
    description: 'Hiển thị tin tức',
    color: 'bg-yellow-50 hover:bg-yellow-100',
  },
  {
    id: 'news_tabs',
    label: 'Tin tức (Tab chuyên mục)',
    icon: <LayoutList size={20} />,
    description: 'Tin theo tab chuyên mục',
    color: 'bg-yellow-50 hover:bg-yellow-100',
  },
  {
    id: 'news_featured',
    label: 'Tin nổi bật',
    icon: <Star size={20} />,
    description: '1 bài lớn + danh sách',
    color: 'bg-yellow-50 hover:bg-yellow-100',
  },
  {
    id: 'gallery',
    label: 'Thư viện ảnh',
    icon: <Images size={20} />,
    description: 'Hiển thị ảnh',
    color: 'bg-pink-50 hover:bg-pink-100',
  },
  {
    id: 'video',
    label: 'Video',
    icon: <Play size={20} />,
    description: 'Nhúng video',
    color: 'bg-red-50 hover:bg-red-100',
  },
  {
    id: 'contact',
    label: 'Biểu mẫu liên hệ',
    icon: <Mail size={20} />,
    description: 'Form liên hệ',
    color: 'bg-indigo-50 hover:bg-indigo-100',
  },
  {
    id: 'team',
    label: 'Nhóm thành viên',
    icon: <Users size={20} />,
    description: 'Hiển thị đội ngũ',
    color: 'bg-cyan-50 hover:bg-cyan-100',
  },
  {
    id: 'faq',
    label: 'Câu hỏi thường gặp',
    icon: <HelpCircle size={20} />,
    description: 'Accordion FAQ',
    color: 'bg-orange-50 hover:bg-orange-100',
  },
  {
    id: 'stats',
    label: 'Thống kê',
    icon: <TrendingUp size={20} />,
    description: 'Hiển thị con số',
    color: 'bg-emerald-50 hover:bg-emerald-100',
  },
  {
    id: 'partners',
    label: 'Đối tác',
    icon: <Link2 size={20} />,
    description: 'Logo đối tác',
    color: 'bg-slate-50 hover:bg-slate-100',
  },
  {
    id: 'announcement',
    label: 'Thông báo',
    icon: <Bell size={20} />,
    description: 'Banner thông báo',
    color: 'bg-amber-50 hover:bg-amber-100',
  },
  {
    id: 'testimonials',
    label: 'Lời cảm ơn',
    icon: <Quote size={20} />,
    description: 'Trích dẫn / thư tri ân',
    color: 'bg-rose-50 hover:bg-rose-100',
  },
  {
    id: 'rich_text',
    label: 'Bài viết (Rich text)',
    icon: <AlignLeft size={20} />,
    description: 'Bài dài HTML full-width',
    color: 'bg-gray-50 hover:bg-gray-100',
  },
]

export function SectionLibrary() {
  const { addSection } = usePageBuilder()

  const handleDragStart = (e: React.DragEvent, template: SectionTemplate) => {
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('sectionTemplate', JSON.stringify({
      type: template.id,
      label: template.label,
    }))
  }

  const handleAddSection = (template: SectionTemplate) => {
    const id = `${template.id}-${Date.now()}`
    addSection({
      id,
      type: template.id,
      title: template.label,
      data: getDefaultSectionConfig(template.id),
    })
  }

  return (
    <div className="w-56 bg-white border-r border-gray-200 overflow-y-auto flex flex-col">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 p-4">
        <h3 className="font-semibold text-gray-900 text-sm">Thành phần trang</h3>
        <p className="text-xs text-gray-500 mt-1">Kéo hoặc nhấp để thêm</p>
      </div>

      {/* Templates */}
      <div className="flex-1 p-3 space-y-2">
        {SECTION_TEMPLATES.map((template) => (
          <div
            key={template.id}
            draggable
            onDragStart={(e) => handleDragStart(e, template)}
            onClick={() => handleAddSection(template)}
            className={`p-3 rounded-lg border border-gray-200 cursor-move transition-all ${template.color}`}
          >
            <div className="flex items-start gap-2">
              <div className="text-primary mt-0.5">{template.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-gray-900">{template.label}</p>
                <p className="text-xs text-gray-600 line-clamp-1">{template.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

