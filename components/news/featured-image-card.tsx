'use client'

import { useState } from 'react'
import { Upload, X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { MediaLibraryModal } from '@/components/shared/media-library-modal'

interface FeaturedImageCardProps {
  image: string | null
  onImageSelect: (image: string) => void
  onImageRemove: () => void
}

export function FeaturedImageCard({ image, onImageSelect, onImageRemove }: FeaturedImageCardProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)

  // Tải ảnh lên /uploads (KHÔNG nhúng base64 — base64 phình DB + vượt giới hạn Server Action gây lỗi 500).
  const uploadFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn tệp ảnh.')
      return
    }
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('files', file)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Tải ảnh thất bại')
      const url = data?.files?.[0]?.url
      if (!url) throw new Error('Không nhận được đường dẫn ảnh')
      onImageSelect(url)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Tải ảnh thất bại')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) uploadFile(file)
  }

  return (
    <div className="p-6 border-b border-gray-200">
      <h3 className="font-semibold text-gray-900 mb-4">Ảnh đại diện</h3>

      {image ? (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="Featured" className="w-full h-48 object-cover rounded-lg" />
          <button
            type="button"
            onClick={onImageRemove}
            className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <>
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition ${
              isDragging ? 'border-primary bg-blue-50' : 'border-gray-300 bg-gray-50'
            }`}
          >
            {uploading ? (
              <Loader2 className="mx-auto mb-2 text-primary animate-spin" size={32} />
            ) : (
              <Upload className="mx-auto mb-2 text-gray-400" size={32} />
            )}
            <p className="text-sm text-gray-600">{uploading ? 'Đang tải ảnh...' : 'Kéo thả ảnh vào đây'}</p>
            <p className="text-xs text-gray-500 mt-1">hoặc</p>
          </div>

          <div className="flex gap-2 mt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="flex-1"
              disabled={uploading}
              onClick={() => setPickerOpen(true)}
            >
              Chọn từ thư viện
            </Button>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              id="featured-file-input"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) uploadFile(file)
                e.target.value = ''
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="flex-1"
              disabled={uploading}
              onClick={() => document.getElementById('featured-file-input')?.click()}
            >
              {uploading ? 'Đang tải...' : 'Tải lên'}
            </Button>
          </div>

          <MediaLibraryModal open={pickerOpen} onOpenChange={setPickerOpen} onSelect={onImageSelect} />
        </>
      )}
    </div>
  )
}
