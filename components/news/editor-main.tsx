'use client'

import { useEffect } from 'react'
import { toast } from 'sonner'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import TiptapYoutube from '@tiptap/extension-youtube'
import { TableKit } from '@tiptap/extension-table'
import { TextAlign } from '@tiptap/extension-text-align'
import { TextStyle, FontSize, FontFamily } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import { Highlight } from '@tiptap/extension-highlight'
import { RichImage } from '@/lib/tiptap/rich-image'
import { Video } from '@/lib/tiptap/video-node'
import { EditorToolbar } from './editor-toolbar'
import { Button } from '@/components/ui/button'
import { slugifyVi } from '@/lib/unique-slug'
import { uploadToUploads } from '@/lib/upload-file'

interface EditorMainProps {
  title: string
  slug: string
  content: string
  onTitleChange: (title: string) => void
  onSlugChange: (slug: string) => void
  onContentChange: (content: string) => void
}

export function EditorMain({
  title,
  slug,
  content,
  onTitleChange,
  onSlugChange,
  onContentChange,
}: EditorMainProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false, autolink: true } }),
      RichImage,
      TiptapYoutube.configure({ nocookie: true, controls: true }),
      Video,
      TableKit.configure({ table: { resizable: true } }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TextStyle,
      Color,
      FontSize,
      FontFamily, // chọn kiểu chữ (Times New Roman, Tahoma...) như trong Word
      Highlight.configure({ multicolor: true }),
    ],
    content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onContentChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class:
          'min-h-[500px] font-serif text-base leading-relaxed focus:outline-none [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:text-xl [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-gray-300 [&_blockquote]:pl-4 [&_blockquote]:italic [&_a]:text-[#0066cc] [&_a]:underline [&_img]:rounded-lg [&_img]:max-w-full [&_pre]:bg-gray-900 [&_pre]:text-white [&_pre]:p-4 [&_pre]:rounded-lg [&_table]:border-collapse [&_table]:w-full [&_td]:border [&_td]:border-gray-300 [&_td]:p-2 [&_th]:border [&_th]:border-gray-300 [&_th]:p-2 [&_th]:bg-gray-100 [&_video]:w-full [&_video]:rounded-lg [&_hr]:my-6 [&_hr]:border-gray-300 [&_mark]:px-0.5 [&_iframe]:pointer-events-none [&_iframe]:w-full [&_iframe]:aspect-video [&_iframe]:rounded-lg [&_.ProseMirror-selectednode]:outline [&_.ProseMirror-selectednode]:outline-2 [&_.ProseMirror-selectednode]:outline-primary',
      },
    },
  })

  // Dán (Ctrl+V) hoặc kéo-thả ẢNH thẳng vào bài → tự upload lên /uploads (không nhét base64).
  useEffect(() => {
    if (!editor) return
    const dom = editor.view.dom
    const insertImageFiles = (files: File[]) => {
      const imgs = files.filter((f) => f.type.startsWith('image/'))
      if (!imgs.length) return false
      imgs.forEach((f) =>
        uploadToUploads(f)
          .then((url) => editor.chain().focus().setImage({ src: url }).run())
          .catch((err) => toast.error(err instanceof Error ? err.message : 'Tải ảnh thất bại')),
      )
      return true
    }
    const onPaste = (e: ClipboardEvent) => {
      const dt = e.clipboardData
      // Copy ảnh từ web/Word có thể nằm ở files HOẶC items -> gom cả hai.
      let files = Array.from(dt?.files || [])
      if (!files.length) {
        files = Array.from(dt?.items || [])
          .filter((it) => it.kind === 'file' && it.type.startsWith('image/'))
          .map((it) => it.getAsFile())
          .filter((f): f is File => !!f)
      }
      if (insertImageFiles(files)) e.preventDefault()
    }
    const onDrop = (e: DragEvent) => {
      if (insertImageFiles(Array.from(e.dataTransfer?.files || []))) e.preventDefault()
    }
    dom.addEventListener('paste', onPaste)
    dom.addEventListener('drop', onDrop)
    return () => {
      dom.removeEventListener('paste', onPaste)
      dom.removeEventListener('drop', onDrop)
    }
  }, [editor])

  const generateSlugFromTitle = () => {
    onSlugChange(slugifyVi(title))
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Title input */}
      <div className="px-6 py-6 border-b border-gray-200 bg-white">
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Nhập tiêu đề bài viết..."
          className="w-full text-4xl font-bold outline-none placeholder-gray-400"
        />
      </div>

      {/* Slug input */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center gap-4">
        <div className="flex-1">
          <label className="text-sm text-gray-600">Đường dẫn</label>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-gray-600">/tin-tuc/</span>
            <input
              type="text"
              value={slug}
              onChange={(e) => onSlugChange(e.target.value)}
              placeholder="slug-bai-viet"
              className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm outline-none focus:border-[#0066cc]"
            />
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={generateSlugFromTitle} className="mt-6">
          Tạo từ tiêu đề
        </Button>
      </div>

      {/* Toolbar */}
      <EditorToolbar editor={editor} />

      {/* Editor area */}
      <div className="flex-1 px-6 py-6 bg-white overflow-y-auto">
        <EditorContent
          editor={editor}
          className="min-h-[500px] p-4 border border-gray-200 rounded-lg focus-within:border-[#0066cc] focus-within:ring-1 focus-within:ring-[#0066cc]"
        />
      </div>
    </div>
  )
}
