'use client'

import { MediaItem } from './media-item'

interface MediaFile {
  id: string
  name: string
  type: 'image' | 'video' | 'pdf'
  thumbnail?: string
}

interface MediaGridProps {
  items: MediaFile[]
  selectedIds: Set<string>
  onSelect: (id: string) => void
  onItemClick: (id: string) => void
  viewMode: 'grid' | 'list'
}

export function MediaGrid({
  items,
  selectedIds,
  onSelect,
  onItemClick,
  viewMode,
}: MediaGridProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Không có file nào</p>
      </div>
    )
  }

  if (viewMode === 'list') {
    return (
      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => onItemClick(item.id)}
            className={`flex items-center gap-4 p-4 bg-white rounded-lg border transition-all cursor-pointer ${
              selectedIds.has(item.id)
                ? 'border-[#0066cc] bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <input
              type="checkbox"
              checked={selectedIds.has(item.id)}
              onChange={(e) => {
                e.stopPropagation()
                onSelect(item.id)
              }}
              className="w-5 h-5 cursor-pointer"
            />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">{item.name}</p>
              <p className="text-sm text-gray-500">
                {item.type === 'image' && 'Hình ảnh'}
                {item.type === 'video' && 'Video'}
                {item.type === 'pdf' && 'Tài liệu PDF'}
              </p>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {items.map((item) => (
        <MediaItem
          key={item.id}
          id={item.id}
          name={item.name}
          type={item.type}
          thumbnail={item.thumbnail}
          isSelected={selectedIds.has(item.id)}
          onSelect={onSelect}
          onClick={onItemClick}
        />
      ))}
    </div>
  )
}
