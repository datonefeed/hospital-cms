'use client'

import { useState } from 'react'
import { ImageIcon, X } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { MediaLibraryModal } from '@/components/shared/media-library-modal'

interface ImageUploadFieldProps {
  label: string
  value: string
  onChange: (url: string) => void
}

export function ImageUploadField({ label, value, onChange }: ImageUploadFieldProps) {
  const [pickerOpen, setPickerOpen] = useState(false)

  return (
    <div>
      <Label className="text-xs font-medium text-gray-700 mb-1 block">{label}</Label>
      {value && (
        <div className="relative mb-2 rounded-md overflow-hidden border border-gray-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="w-full h-24 object-cover" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-black/80"
          >
            <X size={12} />
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => setPickerOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-md border border-input px-2.5 py-1.5 text-xs font-medium hover:bg-muted"
      >
        <ImageIcon size={14} />
        {value ? 'Đổi ảnh' : 'Chọn ảnh'}
      </button>

      <MediaLibraryModal open={pickerOpen} onOpenChange={setPickerOpen} onSelect={onChange} />
    </div>
  )
}
