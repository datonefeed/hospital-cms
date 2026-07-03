'use client'

import { Copy, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useEffect, useState } from 'react'

interface MediaDetailsPanelProps {
  isOpen: boolean
  onClose: () => void
  file?: {
    id: string
    name: string
    type: 'image' | 'video' | 'pdf'
    thumbnail?: string
    size: number
    width?: number
    height?: number
    uploadDate: string
    url: string
    altText?: string
    usedInPages: Array<{ name: string; id: string }>
  }
  onDelete?: (id: string) => void
  onSave?: (id: string, data: { filename?: string; alt?: string }) => void
}

export function MediaDetailsPanel({
  isOpen,
  onClose,
  file,
  onDelete,
  onSave,
}: MediaDetailsPanelProps) {
  const [editingName, setEditingName] = useState(false)
  const [fileName, setFileName] = useState(file?.name || '')
  const [altText, setAltText] = useState(file?.altText || '')

  useEffect(() => {
    setFileName(file?.name || '')
    setAltText(file?.altText || '')
    setEditingName(false)
  }, [file?.id])

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + sizes[i]
  }

  const copyToClipboard = () => {
    if (file?.url) {
      navigator.clipboard.writeText(file.url)
    }
  }

  if (!isOpen || !file) return null

  return (
    <div
      className={`fixed right-0 top-16 h-[calc(100vh-64px)] w-96 bg-white shadow-lg transform transition-transform duration-300 overflow-y-auto z-40 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg"
      >
        <X size={20} className="text-gray-600" />
      </button>

      <div className="p-6 space-y-6">
        {/* Preview */}
        <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
          {file.type === 'image' && file.thumbnail && (
            <img
              src={file.thumbnail}
              alt={file.name}
              className="w-full h-full object-cover"
            />
          )}
          {file.type === 'video' && (
            <video src={file.url} controls className="w-full h-full object-contain bg-black" />
          )}
          {file.type === 'pdf' && (
            <div className="flex items-center justify-center text-red-600">
              <span className="text-4xl font-bold">PDF</span>
            </div>
          )}
        </div>

        {/* File name */}
        <div>
          <label className="text-sm font-medium text-gray-700">Tên file</label>
          <div className="mt-1 flex items-center gap-2">
            {editingName ? (
              <>
                <Input
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="flex-1"
                />
                <Button
                  size="sm"
                  className="bg-[#0066cc]"
                  onClick={() => {
                    setEditingName(false)
                    if (fileName.trim() && fileName !== file.name) {
                      onSave?.(file.id, { filename: fileName.trim() })
                    }
                  }}
                >
                  Lưu
                </Button>
              </>
            ) : (
              <>
                <span className="flex-1 text-gray-900">{fileName}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditingName(true)}
                >
                  Sửa
                </Button>
              </>
            )}
          </div>
        </div>

        {/* File info */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Loại:</span>
            <span className="font-medium text-gray-900">
              {file.type === 'image' && 'Hình ảnh JPEG'}
              {file.type === 'video' && 'Video MP4'}
              {file.type === 'pdf' && 'Tài liệu PDF'}
            </span>
          </div>
          {file.width && file.height && (
            <div className="flex justify-between">
              <span className="text-gray-600">Kích thước:</span>
              <span className="font-medium text-gray-900">
                {file.width}x{file.height}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-600">Dung lượng:</span>
            <span className="font-medium text-gray-900">
              {formatFileSize(file.size)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Ngày upload:</span>
            <span className="font-medium text-gray-900">{file.uploadDate}</span>
          </div>
        </div>

        <div className="border-t pt-4" />

        {/* URL */}
        <div>
          <label className="text-sm font-medium text-gray-700">URL</label>
          <div className="mt-2 flex items-center gap-2 bg-gray-100 rounded-lg p-2">
            <input
              type="text"
              value={file.url}
              readOnly
              className="flex-1 bg-transparent text-sm text-gray-900 outline-none"
            />
            <button
              onClick={copyToClipboard}
              className="p-2 hover:bg-gray-200 rounded transition"
              title="Sao chép"
            >
              <Copy size={16} className="text-gray-600" />
            </button>
          </div>
        </div>

        {/* Alt text */}
        <div>
          <label className="text-sm font-medium text-gray-700">Alt text</label>
          <textarea
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            onBlur={() => {
              if (altText !== (file.altText || '')) {
                onSave?.(file.id, { alt: altText })
              }
            }}
            placeholder="Mô tả ảnh cho SEO..."
            className="w-full mt-2 p-2 border border-gray-300 rounded-lg text-sm"
            rows={3}
          />
        </div>

        <div className="border-t pt-4" />

        {/* Used in */}
        {file.usedInPages && file.usedInPages.length > 0 && (
          <div>
            <label className="text-sm font-medium text-gray-700">Đã dùng trong:</label>
            <div className="mt-2 space-y-2">
              {file.usedInPages.map((page) => (
                <a
                  key={page.id}
                  href="#"
                  className="block text-sm text-[#0066cc] hover:underline"
                >
                  {page.name}
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="border-t pt-4" />

        {/* Delete button */}
        <Button
          variant="outline"
          className="w-full text-red-600 border-red-200 hover:bg-red-50 gap-2"
          onClick={() => onDelete?.(file.id)}
        >
          <Trash2 size={18} />
          Xóa file
        </Button>
      </div>
    </div>
  )
}
