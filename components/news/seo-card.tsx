'use client'

import { Label } from '@/components/ui/label'

interface SeoCardProps {
  metaTitle: string
  metaDescription: string
  onMetaTitleChange: (title: string) => void
  onMetaDescriptionChange: (description: string) => void
}

export function SeoCard({
  metaTitle,
  metaDescription,
  onMetaTitleChange,
  onMetaDescriptionChange,
}: SeoCardProps) {
  return (
    <div className="p-6">
      <h3 className="font-semibold text-gray-900 mb-4">SEO</h3>

      <div className="space-y-4">
        {/* Meta Title */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label htmlFor="meta-title" className="text-sm font-medium">
              Meta title
            </Label>
            <span className="text-xs text-gray-500">
              {metaTitle.length} / 60
            </span>
          </div>
          <input
            id="meta-title"
            type="text"
            value={metaTitle}
            onChange={(e) => onMetaTitleChange(e.target.value.slice(0, 60))}
            maxLength={60}
            placeholder="Tiêu đề SEO"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-[#0066cc]"
          />
        </div>

        {/* Meta Description */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label htmlFor="meta-desc" className="text-sm font-medium">
              Meta description
            </Label>
            <span className="text-xs text-gray-500">
              {metaDescription.length} / 160
            </span>
          </div>
          <textarea
            id="meta-desc"
            value={metaDescription}
            onChange={(e) =>
              onMetaDescriptionChange(e.target.value.slice(0, 160))
            }
            maxLength={160}
            placeholder="Mô tả SEO"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-[#0066cc] resize-none h-20"
          />
        </div>

        {/* Google Preview */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs font-semibold text-gray-600 mb-3">
            Xem trước trên Google
          </p>
          <div className="text-sm">
            <p className="text-blue-600 hover:underline cursor-pointer">
              {metaTitle || 'Tiêu đề bài viết'}
            </p>
            <p className="text-green-700 text-xs mt-1">benhviennhihaiduong.vn</p>
            <p className="text-gray-700 text-sm mt-1 line-clamp-2">
              {metaDescription ||
                'Mô tả bài viết sẽ hiển thị dưới đây...'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
