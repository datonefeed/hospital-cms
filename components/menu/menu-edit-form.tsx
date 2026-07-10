'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Trash2 } from 'lucide-react'
import type { MenuItem } from './menu-tree'

interface MenuEditFormProps {
  item: MenuItem | null
  pages: Array<{ id: string; name: string }>
  posts: Array<{ id: string; title: string }>
  /** Các mục có thể chọn làm cấp trên (chỉ gồm mục gốc, đã loại chính mục đang sửa). */
  parentOptions: Array<{ id: string; label: string }>
  /** false nếu mục đang sửa đã có menu con riêng — không thể lồng nó vào mục khác (tối đa 2 cấp). */
  canHaveParent: boolean
  onSave: (item: MenuItem) => void
  onDelete: (id: string) => void
}

const ICON_OPTIONS = ['📍', '📰', '🔗', '⚙️', '👥', '💼', '📞', '🏥', '📋', '❓']

export function MenuEditForm({ item, pages, posts, parentOptions, canHaveParent, onSave, onDelete }: MenuEditFormProps) {
  const [formData, setFormData] = useState<MenuItem | null>(item)

  useEffect(() => {
    setFormData(item)
  }, [item])

  const handleChange = (key: keyof MenuItem, value: any) => {
    if (formData) {
      setFormData({ ...formData, [key]: value })
    }
  }

  if (!formData) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <div className="text-center text-gray-500">
          <p className="text-lg">Chọn 1 mục menu bên trái để chỉnh sửa</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
      <div>
        <Label htmlFor="label">Tên hiển thị</Label>
        <Input
          id="label"
          value={formData.label}
          onChange={(e) => handleChange('label', e.target.value)}
          placeholder="Nhập tên mục menu"
          className="mt-2"
        />
      </div>

      <div>
        <Label htmlFor="parent-select">Cấp trên (menu con của)</Label>
        {canHaveParent ? (
          <select
            id="parent-select"
            value={formData.parentId ?? ''}
            onChange={(e) => handleChange('parentId', e.target.value || null)}
            className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="">-- Menu gốc (không lồng vào mục nào) --</option>
            {parentOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        ) : (
          <p className="mt-2 text-sm text-gray-500">
            Mục này đang có menu con riêng nên không thể lồng vào mục khác.
          </p>
        )}
      </div>

      <div>
        <Label>Loại liên kết</Label>
        <div className="space-y-3 mt-3">
          {[
            { value: 'internal', label: 'Trang nội bộ' },
            { value: 'post', label: 'Bài viết' },
            { value: 'external', label: 'Link ngoài' },
            { value: 'group', label: 'Không liên kết (làm nhóm cha)' },
          ].map((option) => (
            <label key={option.value} className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="type"
                value={option.value}
                checked={formData.type === option.value}
                onChange={(e) => handleChange('type', e.target.value as MenuItem['type'])}
                className="w-4 h-4"
              />
              <span className="text-sm">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {formData.type === 'internal' && (
        <div>
          <Label htmlFor="page-select">Chọn trang</Label>
          <select
            id="page-select"
            value={formData.target || ''}
            onChange={(e) => handleChange('target', e.target.value)}
            className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="">-- Chọn trang --</option>
            {pages.map((page) => (
              <option key={page.id} value={page.id}>
                {page.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {formData.type === 'post' && (
        <div>
          <Label htmlFor="post-select">Chọn bài viết</Label>
          <select
            id="post-select"
            value={formData.target || ''}
            onChange={(e) => handleChange('target', e.target.value)}
            className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="">-- Chọn bài viết --</option>
            {posts.map((post) => (
              <option key={post.id} value={post.id}>
                {post.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {formData.type === 'external' && (
        <div className="space-y-4">
          <div>
            <Label htmlFor="url">URL</Label>
            <Input
              id="url"
              type="url"
              value={formData.target || ''}
              onChange={(e) => handleChange('target', e.target.value)}
              placeholder="https://example.com"
              className="mt-2"
            />
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.openInNewTab || false}
              onChange={(e) => handleChange('openInNewTab', e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm">Mở trong tab mới</span>
          </label>
        </div>
      )}

      <div>
        <Label>Icon menu (tùy chọn)</Label>
        <div className="flex gap-2 mt-3 flex-wrap">
          {ICON_OPTIONS.map((icon) => (
            <button
              key={icon}
              onClick={() => handleChange('icon', formData.icon === icon ? undefined : icon)}
              className={`text-2xl p-2 rounded border transition-colors ${
                formData.icon === icon ? 'bg-blue-100 border-blue-400' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {icon}
            </button>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={formData.visible}
          onChange={(e) => handleChange('visible', e.target.checked)}
          className="w-4 h-4"
        />
        <span className="text-sm">Hiển thị mục này</span>
      </label>

      <div className="flex gap-3 pt-4 border-t">
        <Button
          onClick={() => onSave(formData)}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Lưu thay đổi
        </Button>
        <Button
          variant="outline"
          className="text-red-600 border-red-200 hover:bg-red-50"
          onClick={() => onDelete(formData.id)}
        >
          <Trash2 size={16} className="mr-2" />
          Xóa mục này
        </Button>
      </div>
    </div>
  )
}
