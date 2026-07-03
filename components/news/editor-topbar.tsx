'use client'

import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface EditorTopbarProps {
  onSaveDraft: () => void
  onPreview: () => void
  onPublish: () => void
}

export function EditorTopbar({ onSaveDraft, onPreview, onPublish }: EditorTopbarProps) {
  return (
    <div className="fixed top-0 left-60 right-0 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm z-40">
      {/* Left: Back button */}
      <div className="flex items-center gap-4">
        <Link href="/admin/posts" className="hover:opacity-70 transition">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-lg font-semibold">Viết bài mới</h1>
      </div>

      {/* Right: Action buttons */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          onClick={onSaveDraft}
        >
          Lưu nháp
        </Button>
        <Button
          variant="outline"
          onClick={onPreview}
        >
          Xem trước
        </Button>
        <Button
          onClick={onPublish}
          className="bg-[#0066cc] hover:bg-[#0052a3] text-white"
        >
          Đăng bài
        </Button>
      </div>
    </div>
  )
}
