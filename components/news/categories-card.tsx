'use client'

import { useState } from 'react'
import { Plus, Loader2, X } from 'lucide-react'
import { toast } from 'sonner'
import { Label } from '@/components/ui/label'
import { createCategory, deleteCategory } from '@/actions/post.actions'

interface CategoriesCardProps {
  categories: { id: string; name: string }[]
  selectedCategoryId: string | null
  onCategoryChange: (id: string) => void
  /** Cha nạp lại danh sách sau khi thêm/xóa (getCategories().then(setCategories)). */
  onCategoriesReload: () => void | Promise<void>
}

export function CategoriesCard({
  categories,
  selectedCategoryId,
  onCategoryChange,
  onCategoriesReload,
}: CategoriesCardProps) {
  const [newName, setNewName] = useState('')
  const [adding, setAdding] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const handleAdd = async () => {
    const name = newName.trim()
    if (!name) return
    setAdding(true)
    try {
      const res = await createCategory(name)
      if ('error' in res) {
        toast.error(res.error)
        return
      }
      setNewName('')
      await onCategoriesReload()
      onCategoryChange(res.id) // tự chọn chuyên mục vừa tạo
      toast.success('Đã thêm chuyên mục.')
    } catch {
      toast.error('Không thêm được chuyên mục, vui lòng thử lại.')
    } finally {
      setAdding(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Xóa chuyên mục "${name}"? Các bài thuộc chuyên mục này sẽ trở thành "chưa phân loại".`)) return
    setBusyId(id)
    try {
      await deleteCategory(id)
      if (selectedCategoryId === id) onCategoryChange('') // bỏ chọn nếu đang chọn cái bị xóa
      await onCategoriesReload()
      toast.success('Đã xóa chuyên mục.')
    } catch {
      toast.error('Không xóa được chuyên mục, vui lòng thử lại.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="p-6 border-b border-gray-200">
      <h3 className="font-semibold text-gray-900 mb-4">Chuyên mục</h3>

      <div className="space-y-2">
        {categories.length === 0 && <p className="text-xs text-gray-400">Chưa có chuyên mục nào. Thêm một mục bên dưới.</p>}
        {categories.map((category) => (
          <div key={category.id} className="group flex items-center">
            <input
              type="radio"
              name="post-category"
              id={`category-${category.id}`}
              checked={selectedCategoryId === category.id}
              onChange={() => onCategoryChange(category.id)}
              className="w-4 h-4 border border-gray-300 text-[#0066cc] outline-none cursor-pointer"
            />
            <Label htmlFor={`category-${category.id}`} className="ml-3 flex-1 text-sm cursor-pointer">
              {category.name}
            </Label>
            <button
              type="button"
              title="Xóa chuyên mục"
              onClick={() => handleDelete(category.id, category.name)}
              disabled={busyId === category.id}
              className="ml-2 flex h-6 w-6 items-center justify-center rounded text-gray-400 opacity-0 transition-opacity hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
            >
              {busyId === category.id ? <Loader2 size={14} className="animate-spin" /> : <X size={14} />}
            </button>
          </div>
        ))}
      </div>

      {/* Thêm chuyên mục mới ngay tại đây */}
      <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-4">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleAdd()
            }
          }}
          placeholder="Tên chuyên mục mới..."
          className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#0066cc]"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={adding || !newName.trim()}
          className="flex items-center gap-1 rounded bg-[#0066cc] px-3 py-2 text-sm font-medium text-white hover:bg-[#0055aa] disabled:opacity-50"
        >
          {adding ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
          Thêm
        </button>
      </div>
    </div>
  )
}
