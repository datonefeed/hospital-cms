'use client'

import { Play, FileText, CheckCircle2 } from 'lucide-react'

interface MediaItemProps {
  id: string
  name: string
  type: 'image' | 'video' | 'pdf'
  thumbnail?: string
  isSelected?: boolean
  onSelect?: (id: string) => void
  onClick?: (id: string) => void
}

export function MediaItem({
  id,
  name,
  type,
  thumbnail,
  isSelected,
  onSelect,
  onClick,
}: MediaItemProps) {
  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onSelect?.(id)
  }

  return (
    <div
      onClick={() => onClick?.(id)}
      className={`group relative bg-white rounded-lg overflow-hidden cursor-pointer transition-all ${
        isSelected ? 'ring-2 ring-[#0066cc]' : 'hover:shadow-lg'
      }`}
    >
      {/* Thumbnail Container */}
      <div className="aspect-square bg-gray-100 relative overflow-hidden">
        {type === 'image' && thumbnail && (
          <img
            src={thumbnail}
            alt={name}
            className="w-full h-full object-cover group-hover:brightness-75 transition"
          />
        )}

        {type === 'video' && (
          <div className="w-full h-full flex items-center justify-center bg-gray-800">
            <Play size={48} className="text-white fill-white" />
          </div>
        )}

        {type === 'pdf' && (
          <div className="w-full h-full flex items-center justify-center bg-red-50">
            <FileText size={48} className="text-red-600" />
          </div>
        )}

        {/* Hover overlay */}
        {!isSelected && (
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition" />
        )}

        {/* Checkbox */}
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => {}}
          onClick={handleCheckboxClick}
          className="absolute top-2 left-2 w-5 h-5 cursor-pointer"
        />

        {/* Selection indicator */}
        {isSelected && (
          <div className="absolute top-2 right-2">
            <CheckCircle2 size={24} className="text-[#0066cc] fill-[#0066cc]" />
          </div>
        )}
      </div>

      {/* File name */}
      <div className="p-3 bg-white">
        <p className="text-sm font-medium text-gray-900 truncate" title={name}>
          {name}
        </p>
      </div>
    </div>
  )
}
