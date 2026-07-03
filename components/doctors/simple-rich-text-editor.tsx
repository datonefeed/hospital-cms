'use client'

import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Bold, Italic, List, Underline } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SimpleRichTextEditorProps {
  content: string
  onChange: (html: string) => void
}

export function SimpleRichTextEditor({ content, onChange }: SimpleRichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: 'min-h-32 text-sm leading-relaxed focus:outline-none [&_ul]:list-disc [&_ul]:pl-5',
      },
    },
  })

  if (!editor) return null

  const toolbarButton = (icon: React.ReactNode, title: string, onClick: () => void, isActive: boolean) => (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      className={`h-7 w-7 p-0 ${isActive ? 'bg-gray-200 text-gray-900' : ''}`}
      onClick={onClick}
      title={title}
    >
      {icon}
    </Button>
  )

  return (
    <div className="overflow-hidden rounded-lg border border-input">
      <div className="flex items-center gap-1 border-b border-input bg-muted/40 p-1.5">
        {toolbarButton(<Bold size={15} />, 'Đậm', () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'))}
        {toolbarButton(<Italic size={15} />, 'Nghiêng', () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'))}
        {toolbarButton(
          <Underline size={15} />,
          'Gạch chân',
          () => editor.chain().focus().toggleUnderline().run(),
          editor.isActive('underline'),
        )}
        {toolbarButton(
          <List size={15} />,
          'Danh sách',
          () => editor.chain().focus().toggleBulletList().run(),
          editor.isActive('bulletList'),
        )}
      </div>
      <div className="px-3 py-2">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
