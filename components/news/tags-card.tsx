'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { Label } from '@/components/ui/label'

interface TagsCardProps {
  tags: string[]
  onAddTag: (tag: string) => void
  onRemoveTag: (tag: string) => void
}

export function TagsCard({ tags, onAddTag, onRemoveTag }: TagsCardProps) {
  const [tagInput, setTagInput] = useState('')

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      onAddTag(tagInput.trim())
      setTagInput('')
    }
  }

  return (
    <div className="p-6 border-b border-gray-200">
      <h3 className="font-semibold text-gray-900 mb-4">Tags</h3>

      {/* Tag input */}
      <input
        type="text"
        value={tagInput}
        onChange={(e) => setTagInput(e.target.value)}
        onKeyDown={handleAddTag}
        placeholder="Nhập tag, nhấn Enter"
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-[#0066cc] focus:ring-1 focus:ring-[#0066cc]"
      />

      {/* Tags display */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-4">
          {tags.map((tag) => (
            <div
              key={tag}
              className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
            >
              {tag}
              <button
                onClick={() => onRemoveTag(tag)}
                className="hover:opacity-70 transition"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
