'use client'

import { Upload } from 'lucide-react'
import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { useUploadThing } from '@/lib/uploadthing-client'

export interface UploadZoneHandle {
  open: () => void
}

interface UploadZoneProps {
  onUploadComplete: () => void
}

export const UploadZone = forwardRef<UploadZoneHandle, UploadZoneProps>(function UploadZone(
  { onUploadComplete },
  ref
) {
  const [isDragging, setIsDragging] = useState(false)
  const [uploadingFiles, setUploadingFiles] = useState<string[]>([])
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useImperativeHandle(ref, () => ({
    open: () => inputRef.current?.click(),
  }))

  const { startUpload, isUploading } = useUploadThing('mediaUploader', {
    onUploadProgress: (p) => setProgress(p),
    onClientUploadComplete: () => {
      setUploadingFiles([])
      setProgress(0)
      onUploadComplete()
    },
    onUploadError: (e) => {
      setUploadingFiles([])
      setProgress(0)
      setError(e.message || 'Tải file lên thất bại')
    },
  })

  const handleFiles = (files: File[]) => {
    if (files.length === 0) return
    setError(null)
    setUploadingFiles(files.map((f) => f.name))
    setProgress(0)
    startUpload(files)
  }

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
    handleFiles(Array.from(e.dataTransfer.files))
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files))
    }
    e.target.value = ''
  }

  return (
    <div className="mb-8">
      <label
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`block border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
          isDragging
            ? 'border-[#0066cc] bg-blue-50'
            : 'border-gray-300 bg-gray-50 hover:border-gray-400'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,video/*,.pdf"
          onChange={handleFileInput}
          className="hidden"
          disabled={isUploading}
        />
        <div className="flex flex-col items-center gap-3">
          <Upload size={40} className="text-[#0066cc]" />
          <div>
            <p className="font-semibold text-gray-900">
              Kéo ảnh/video vào đây
            </p>
            <p className="text-sm text-gray-600 mt-1">
              Hoặc nhấn để chọn file từ máy tính
            </p>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Hỗ trợ: JPG, PNG, GIF, MP4, PDF | Ảnh tối đa 8MB, video tối đa 64MB
          </p>
        </div>
      </label>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {uploadingFiles.length > 0 && (
        <div className="mt-4 space-y-2">
          {uploadingFiles.map((filename) => (
            <div key={filename}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-gray-700">{filename}</span>
                <span className="text-xs text-gray-500">{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-[#0066cc] h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
})
