'use client'

import { Label } from '@/components/ui/label'

interface CategoriesCardProps {
  categories: { id: string; name: string }[]
  selectedCategoryId: string | null
  onCategoryChange: (id: string) => void
}

export function CategoriesCard({ categories, selectedCategoryId, onCategoryChange }: CategoriesCardProps) {
  return (
    <div className="p-6 border-b border-gray-200">
      <h3 className="font-semibold text-gray-900 mb-4">Chuyên mục</h3>

      <div className="space-y-3">
        {categories.length === 0 && <p className="text-xs text-gray-400">Chưa có chuyên mục nào.</p>}
        {categories.map((category) => (
          <div key={category.id} className="flex items-center">
            <input
              type="radio"
              name="post-category"
              id={`category-${category.id}`}
              checked={selectedCategoryId === category.id}
              onChange={() => onCategoryChange(category.id)}
              className="w-4 h-4 border border-gray-300 text-[#0066cc] outline-none cursor-pointer"
            />
            <Label htmlFor={`category-${category.id}`} className="ml-3 text-sm cursor-pointer">
              {category.name}
            </Label>
          </div>
        ))}
      </div>
    </div>
  )
}
