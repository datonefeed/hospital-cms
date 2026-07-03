'use client'

import { Upload, LayoutGrid, List } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface MediaToolbarProps {
  viewMode: 'grid' | 'list'
  onViewModeChange: (mode: 'grid' | 'list') => void
  searchQuery: string
  onSearchChange: (query: string) => void
  filterType: 'all' | 'images' | 'videos' | 'pdf'
  onFilterChange: (type: 'all' | 'images' | 'videos' | 'pdf') => void
  onUploadClick: () => void
}

export function MediaToolbar({
  viewMode,
  onViewModeChange,
  searchQuery,
  onSearchChange,
  filterType,
  onFilterChange,
  onUploadClick,
}: MediaToolbarProps) {
  return (
    <div className="mb-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Thư viện Media</h1>
        <Button className="bg-[#0066cc] hover:bg-blue-700 text-white gap-2" onClick={onUploadClick}>
          <Upload size={18} />
          Tải ảnh/video lên
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Input
          placeholder="Tìm kiếm file..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="flex-1"
        />

        <select
          value={filterType}
          onChange={(e) => onFilterChange(e.target.value as any)}
          className="px-4 py-2 border border-gray-300 rounded-md bg-white text-sm"
        >
          <option value="all">Tất cả</option>
          <option value="images">Ảnh</option>
          <option value="videos">Video</option>
          <option value="pdf">Tài liệu PDF</option>
        </select>

        <div className="flex border border-gray-300 rounded-md overflow-hidden">
          <button
            onClick={() => onViewModeChange('grid')}
            className={`p-2 ${
              viewMode === 'grid'
                ? 'bg-[#0066cc] text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <LayoutGrid size={20} />
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            className={`p-2 border-l border-gray-300 ${
              viewMode === 'list'
                ? 'bg-[#0066cc] text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <List size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}
