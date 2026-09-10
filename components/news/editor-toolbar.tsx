'use client'

import { useRef, useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Film,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Maximize2,
  Minus,
  Quote,
  RotateCcw,
  RotateCw,
  Table as TableIcon,
  Underline,
  Video,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { uploadToUploads } from '@/lib/upload-file'

interface EditorToolbarProps {
  editor: Editor | null
}

const FONT_SIZES = [
  { label: 'Cỡ chữ', value: '' },
  { label: 'Nhỏ', value: '14px' },
  { label: 'Vừa', value: '18px' },
  { label: 'Lớn', value: '24px' },
  { label: 'Rất lớn', value: '32px' },
]

// Kiểu chữ như trong Word. Giá trị kèm font dự phòng để trang công khai hiển thị đúng
// dù máy người xem thiếu font đó.
const FONT_FAMILIES = [
  { label: 'Kiểu chữ (mặc định)', value: '' },
  { label: 'Times New Roman', value: "'Times New Roman', serif" },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Tahoma', value: 'Tahoma, sans-serif' },
  { label: 'Verdana', value: 'Verdana, sans-serif' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Roboto', value: "'Roboto', sans-serif" },
  { label: 'Courier New', value: "'Courier New', monospace" },
]

const COLORS = ['#111827', '#dc2626', '#ea580c', '#16a34a', '#0066cc', '#7c3aed']

export function EditorToolbar({ editor }: EditorToolbarProps) {
  const imageInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState<'image' | 'video' | null>(null)
  if (!editor) return null

  const btn = (icon: React.ReactNode, title: string, onClick: () => void, isActive = false, textLabel?: string) => (
    <Button
      size="sm"
      variant="ghost"
      className={`h-8 w-8 p-0 ${textLabel ? 'text-sm font-bold' : ''} ${isActive ? 'bg-gray-200 text-gray-900' : ''}`}
      onClick={onClick}
      title={title}
      type="button"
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

  const handleVideoLink = () => {
    const url = window.prompt('Dán link video YouTube:')
    if (!url) return
    editor.commands.setYoutubeVideo({ src: url })
  }

  const handleTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
  }

  // Upload ảnh / video từ máy lên /uploads rồi chèn (không nhét base64).
  const uploadFile = async (file: File, kind: 'image' | 'video') => {
    const okType = kind === 'image' ? file.type.startsWith('image/') : file.type.startsWith('video/')
    if (!okType) {
      toast.error(kind === 'image' ? 'Vui lòng chọn tệp ảnh.' : 'Vui lòng chọn tệp video.')
      return
    }
    setUploading(kind)
    try {
      const url = await uploadToUploads(file)
      if (kind === 'image') editor.chain().focus().setImage({ src: url }).run()
      else editor.chain().focus().insertContent(`<video src="${url}"></video>`).run()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Tải lên thất bại')
    } finally {
      setUploading(null)
    }
  }

  const imageSelected = editor.isActive('image')
  const setImgWidth = (w: string) => editor.chain().focus().updateAttributes('image', { width: w }).run()
  const setImgAlign = (a: string) => editor.chain().focus().updateAttributes('image', { align: a }).run()

  const sep = <div className="w-px h-6 bg-gray-300 mx-1" />

  return (
    <div className="bg-gray-50 border-b border-gray-200 p-2 flex flex-wrap gap-1 items-center sticky top-0 z-10">
      {/* Định dạng chữ */}
      {btn(<Bold size={18} />, 'Đậm (Ctrl+B)', () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'))}
      {btn(<Italic size={18} />, 'Nghiêng (Ctrl+I)', () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'))}
      {btn(<Underline size={18} />, 'Gạch chân (Ctrl+U)', () => editor.chain().focus().toggleUnderline().run(), editor.isActive('underline'))}
      {btn(<Highlighter size={18} />, 'Tô nền chữ', () => editor.chain().focus().toggleHighlight({ color: '#fde68a' }).run(), editor.isActive('highlight'))}

      {/* Kiểu chữ (font family) — như trong Word */}
      <select
        className="h-8 text-sm border border-gray-300 rounded px-1 bg-white max-w-[150px]"
        title="Kiểu chữ"
        value={(editor.getAttributes('textStyle').fontFamily as string) || ''}
        onChange={(e) => {
          const v = e.target.value
          if (v) editor.chain().focus().setFontFamily(v).run()
          else editor.chain().focus().unsetFontFamily().run()
        }}
      >
        {FONT_FAMILIES.map((f) => (
          <option key={f.label} value={f.value} style={{ fontFamily: f.value || undefined }}>
            {f.label}
          </option>
        ))}
      </select>

      {/* Màu chữ */}
      <div className="flex items-center gap-0.5 px-1" title="Màu chữ">
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => editor.chain().focus().setColor(c).run()}
            className="h-5 w-5 rounded-full border border-gray-300"
            style={{ backgroundColor: c }}
            title={`Màu ${c}`}
          />
        ))}
        <button
          type="button"
          onClick={() => editor.chain().focus().unsetColor().run()}
          className="h-5 px-1.5 text-[11px] text-gray-500 hover:text-gray-800"
          title="Bỏ màu"
        >
          Xóa
        </button>
      </div>

      {/* Cỡ chữ */}
      <select
        className="h-8 text-sm border border-gray-300 rounded px-1 bg-white"
        title="Cỡ chữ"
        value=""
        onChange={(e) => {
          const v = e.target.value
          if (v) editor.chain().focus().setFontSize(v).run()
          else editor.chain().focus().unsetFontSize().run()
          e.target.selectedIndex = 0
        }}
      >
        {FONT_SIZES.map((f) => (
          <option key={f.label} value={f.value}>
            {f.label}
          </option>
        ))}
      </select>

      {sep}

      {/* Tiêu đề */}
      {btn(<Heading1 size={18} />, 'Tiêu đề 1', () => editor.chain().focus().toggleHeading({ level: 1 }).run(), editor.isActive('heading', { level: 1 }), 'H1')}
      {btn(<Heading2 size={18} />, 'Tiêu đề 2', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }), 'H2')}
      {btn(<Heading3 size={18} />, 'Tiêu đề 3', () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 }), 'H3')}

      {sep}

      {/* Căn lề */}
      {btn(<AlignLeft size={18} />, 'Căn trái', () => editor.chain().focus().setTextAlign('left').run(), editor.isActive({ textAlign: 'left' }))}
      {btn(<AlignCenter size={18} />, 'Căn giữa', () => editor.chain().focus().setTextAlign('center').run(), editor.isActive({ textAlign: 'center' }))}
      {btn(<AlignRight size={18} />, 'Căn phải', () => editor.chain().focus().setTextAlign('right').run(), editor.isActive({ textAlign: 'right' }))}

      {sep}

      {/* Danh sách */}
      {btn(<List size={18} />, 'Danh sách chấm', () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'))}
      {btn(<ListOrdered size={18} />, 'Danh sách số', () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'))}
      {btn(<Quote size={18} />, 'Trích dẫn', () => editor.chain().focus().toggleBlockquote().run(), editor.isActive('blockquote'))}
      {btn(<Code size={18} />, 'Khối code', () => editor.chain().focus().toggleCodeBlock().run(), editor.isActive('codeBlock'))}
      {btn(<Minus size={18} />, 'Đường kẻ ngang', () => editor.chain().focus().setHorizontalRule().run())}

      {sep}

      {/* Chèn media */}
      {btn(<Link2 size={18} />, 'Chèn liên kết', handleLink, editor.isActive('link'))}
      {btn(
        uploading === 'image' ? <Loader2 size={18} className="animate-spin" /> : <ImageIcon size={18} />,
        uploading === 'image' ? 'Đang tải ảnh...' : 'Chèn ảnh (tải từ máy)',
        () => uploading || imageInputRef.current?.click(),
      )}
      {btn(
        uploading === 'video' ? <Loader2 size={18} className="animate-spin" /> : <Film size={18} />,
        uploading === 'video' ? 'Đang tải video...' : 'Tải video từ máy',
        () => uploading || videoInputRef.current?.click(),
      )}
      {btn(<Video size={18} />, 'Nhúng video YouTube (dán link)', handleVideoLink)}
      {btn(<TableIcon size={18} />, 'Chèn bảng', handleTable)}

      {sep}

      {/* Hoàn tác */}
      {btn(<RotateCcw size={18} />, 'Hoàn tác (Ctrl+Z)', () => editor.chain().focus().undo().run())}
      {btn(<RotateCw size={18} />, 'Làm lại (Ctrl+Shift+Z)', () => editor.chain().focus().redo().run())}

      {/* Thanh chỉnh ẢNH — chỉ hiện khi đang chọn 1 ảnh */}
      {imageSelected && (
        <div className="flex items-center gap-1 w-full mt-2 pt-2 border-t border-gray-200">
          <Maximize2 size={14} className="text-gray-500" />
          <span className="text-xs text-gray-500 mr-1">Ảnh đang chọn:</span>
          {(['25%', '50%', '75%', '100%'] as const).map((w) => (
            <Button key={w} size="sm" variant="outline" type="button" className="h-7 px-2 text-xs" onClick={() => setImgWidth(w)}>
              {w}
            </Button>
          ))}
          <div className="w-px h-5 bg-gray-300 mx-1" />
          {btn(<AlignLeft size={16} />, 'Ảnh căn trái', () => setImgAlign('left'))}
          {btn(<AlignCenter size={16} />, 'Ảnh căn giữa', () => setImgAlign('center'))}
          {btn(<AlignRight size={16} />, 'Ảnh căn phải', () => setImgAlign('right'))}
        </div>
      )}

      {/* Thanh điều khiển BẢNG — hiện khi con trỏ đang trong bảng */}
      {editor.isActive('table') && (
        <div className="flex flex-wrap items-center gap-1 w-full mt-2 pt-2 border-t border-gray-200">
          <span className="text-xs text-gray-500 mr-1">Bảng:</span>
          <Button size="sm" variant="outline" type="button" className="h-7 px-2 text-xs" onClick={() => editor.chain().focus().addRowBefore().run()}>+ Hàng trên</Button>
          <Button size="sm" variant="outline" type="button" className="h-7 px-2 text-xs" onClick={() => editor.chain().focus().addRowAfter().run()}>+ Hàng dưới</Button>
          <Button size="sm" variant="outline" type="button" className="h-7 px-2 text-xs" onClick={() => editor.chain().focus().deleteRow().run()}>Xóa hàng</Button>
          <div className="w-px h-5 bg-gray-300 mx-1" />
          <Button size="sm" variant="outline" type="button" className="h-7 px-2 text-xs" onClick={() => editor.chain().focus().addColumnBefore().run()}>+ Cột trái</Button>
          <Button size="sm" variant="outline" type="button" className="h-7 px-2 text-xs" onClick={() => editor.chain().focus().addColumnAfter().run()}>+ Cột phải</Button>
          <Button size="sm" variant="outline" type="button" className="h-7 px-2 text-xs" onClick={() => editor.chain().focus().deleteColumn().run()}>Xóa cột</Button>
          <div className="w-px h-5 bg-gray-300 mx-1" />
          <Button size="sm" variant="outline" type="button" className="h-7 px-2 text-xs text-red-600 border-red-200 hover:bg-red-50" onClick={() => editor.chain().focus().deleteTable().run()}>Xóa bảng</Button>
        </div>
      )}

      {/* Input file ẩn */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) uploadFile(f, 'image')
          e.target.value = ''
        }}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) uploadFile(f, 'video')
          e.target.value = ''
        }}
      />
    </div>
  )
}
