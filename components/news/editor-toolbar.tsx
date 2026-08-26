'use client'

import { useRef, useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Quote,
  RotateCcw,
  RotateCw,
  Table as TableIcon,
  Underline,
  Video,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

interface EditorToolbarProps {
  editor: Editor | null
}

export function EditorToolbar({ editor }: EditorToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  if (!editor) return null

  const toolbarButton = (
    icon: React.ReactNode,
    title: string,
    onClick: () => void,
    isActive = false,
    textLabel?: string,
  ) => (
    <Button
      size="sm"
      variant="ghost"
      className={`h-8 w-8 p-0 ${textLabel ? 'text-sm font-bold' : ''} ${
        isActive ? 'bg-gray-200 text-gray-900' : ''
      }`}
      onClick={onClick}
      title={title}
    >
      {textLabel ?? icon}
    </Button>
  )

  const handleLink = () => {
    const previousUrl = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('Nhập URL liên kết:', previousUrl ?? 'https://')
    if (url === null) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  // Chèn ảnh bằng cách UPLOAD từ máy (không bắt nhập URL). Ảnh lưu /uploads, chèn theo đường dẫn.
  const handleImage = () => {
    if (!uploading) fileInputRef.current?.click()
  }

  const uploadAndInsert = async (file: File) => {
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
      editor.chain().focus().setImage({ src: url }).run()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Tải ảnh thất bại')
    } finally {
      setUploading(false)
    }
  }

  const handleVideo = () => {
    const url = window.prompt('Nhập URL video YouTube:')
    if (!url) return
    editor.commands.setYoutubeVideo({ src: url })
  }

  const handleTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
  }

  return (
    <div className="bg-gray-50 border-b border-gray-200 p-3 flex flex-wrap gap-2 items-center">
      {/* Text formatting */}
      <div className="flex gap-1 border-r border-gray-300 pr-3">
        {toolbarButton(<Bold size={18} />, 'Đậm (Ctrl+B)', () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'))}
        {toolbarButton(<Italic size={18} />, 'Nghiêng (Ctrl+I)', () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'))}
        {toolbarButton(<Underline size={18} />, 'Gạch chân (Ctrl+U)', () => editor.chain().focus().toggleUnderline().run(), editor.isActive('underline'))}
      </div>

      {/* Headings */}
      <div className="flex gap-1 border-r border-gray-300 pr-3">
        {toolbarButton(<Heading1 size={18} />, 'Heading 1', () => editor.chain().focus().toggleHeading({ level: 1 }).run(), editor.isActive('heading', { level: 1 }), 'H1')}
        {toolbarButton(<Heading2 size={18} />, 'Heading 2', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }), 'H2')}
        {toolbarButton(<Heading3 size={18} />, 'Heading 3', () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 }), 'H3')}
      </div>

      {/* Lists */}
      <div className="flex gap-1 border-r border-gray-300 pr-3">
        {toolbarButton(<List size={18} />, 'Danh sách', () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'))}
        {toolbarButton(<ListOrdered size={18} />, 'Danh sách đánh số', () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'))}
      </div>

      {/* Media & embeds */}
      <div className="flex gap-1 border-r border-gray-300 pr-3">
        {toolbarButton(<Link2 size={18} />, 'Chèn liên kết', handleLink, editor.isActive('link'))}
        {toolbarButton(
          uploading ? <Loader2 size={18} className="animate-spin" /> : <ImageIcon size={18} />,
          uploading ? 'Đang tải ảnh...' : 'Chèn ảnh (tải từ máy)',
          handleImage,
        )}
        {toolbarButton(<Video size={18} />, 'Chèn video', handleVideo)}
        {toolbarButton(<TableIcon size={18} />, 'Chèn bảng', handleTable)}
      </div>

      {/* Other */}
      <div className="flex gap-1 border-r border-gray-300 pr-3">
        {toolbarButton(<Quote size={18} />, 'Trích dẫn', () => editor.chain().focus().toggleBlockquote().run(), editor.isActive('blockquote'))}
        {toolbarButton(<Code size={18} />, 'Code', () => editor.chain().focus().toggleCodeBlock().run(), editor.isActive('codeBlock'))}
      </div>

      {/* Undo/Redo */}
      <div className="flex gap-1 pl-0">
        {toolbarButton(<RotateCcw size={18} />, 'Hoàn tác (Ctrl+Z)', () => editor.chain().focus().undo().run())}
        {toolbarButton(<RotateCw size={18} />, 'Làm lại (Ctrl+Shift+Z)', () => editor.chain().focus().redo().run())}
      </div>

      {/* Input file ẩn cho nút chèn ảnh (upload từ máy) */}
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) uploadAndInsert(file)
          e.target.value = ''
        }}
      />
    </div>
  )
}
