'use client'

import { useState } from 'react'
import { Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface FeaturedImageCardProps {
  image: string | null
  onImageSelect: (image: string) => void
  onImageRemove: () => void
}

export function FeaturedImageCard({
  image,
  onImageSelect,
  onImageRemove,
}: FeaturedImageCardProps) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    // Handle file drop
  }

  return (
    <div className="p-6 border-b border-gray-200">
      <h3 className="font-semibold text-gray-900 mb-4">Ảnh đại diện</h3>

      {image ? (
        <div className="relative">
          <img
            src={image}
            alt="Featured"
            className="w-full h-48 object-cover rounded-lg"
          />
          <button
            onClick={onImageRemove}
            className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <>
          {/* Drag drop area */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition ${
              isDragging
                ? 'border-[#0066cc] bg-blue-50'
                : 'border-gray-300 bg-gray-50'
            }`}
          >
            <Upload className="mx-auto mb-2 text-gray-400" size={32} />
            <p className="text-sm text-gray-600">Kéo thả ảnh vào đây</p>
            <p className="text-xs text-gray-500 mt-1">hoặc</p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 mt-4">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => {
                // Simulate image selection
                onImageSelect('/hospital-intro.png')
              }}
            >
              Chọn từ thư viện
            </Button>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  const reader = new FileReader()
                  reader.onload = (event) => {
                    onImageSelect(event.target?.result as string)
                  }
                  reader.readAsDataURL(e.target.files[0])
                }
              }}
              id="file-input"
            />
            <label htmlFor="file-input" className="flex-1">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => document.getElementById('file-input')?.click()}
              >
                Tải lên
              </Button>
            </label>
          </div>
        </>
      )}
    </div>
  )
}
