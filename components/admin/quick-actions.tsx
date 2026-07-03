'use client'

import { Button } from '@/components/ui/button'

export function QuickActions() {
  const actions = [
    { icon: '✏️', label: 'Viết bài mới', href: '/admin/posts/new' },
    { icon: '📤', label: 'Upload ảnh/video', href: '/admin/media' },
    { icon: '➕', label: 'Thêm trang', href: '/admin/pages' },
    { icon: '⚙️', label: 'Cài đặt', href: '/admin/settings' },
  ]

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Thao tác nhanh</h3>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action, idx) => (
          <a
            key={idx}
            href={action.href}
            className="flex items-center gap-2 p-3 bg-gray-50 hover:bg-[#0066cc] text-gray-900 hover:text-white rounded-lg border border-gray-200 hover:border-[#0066cc] transition-all text-sm font-medium"
          >
            <span className="text-lg">{action.icon}</span>
            {action.label}
          </a>
        ))}
      </div>
    </div>
  )
}
