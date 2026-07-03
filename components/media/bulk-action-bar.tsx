'use client'

import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface BulkActionBarProps {
  selectedCount: number
  onDelete: () => void
  onClose: () => void
}

export function BulkActionBar({
  selectedCount,
  onDelete,
  onClose,
}: BulkActionBarProps) {
  if (selectedCount === 0) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-30">
      <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
        <span className="text-gray-900 font-medium">
          Đã chọn {selectedCount} file
        </span>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={onClose}
          >
            Bỏ chọn
          </Button>
          <Button
            className="bg-red-600 hover:bg-red-700 text-white gap-2"
            onClick={onDelete}
          >
            <Trash2 size={18} />
            Xóa hàng loạt
          </Button>
        </div>
      </div>
    </div>
  )
}
