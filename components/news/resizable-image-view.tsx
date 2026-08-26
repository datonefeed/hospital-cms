'use client'

import { useRef } from 'react'
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { GripVertical, ChevronUp, ChevronDown, X } from 'lucide-react'

/**
 * Ảnh trong editor: kéo góc để đổi KÍCH THƯỚC, nút ⬆⬇ để CHUYỂN LÊN/XUỐNG (khỏi cần kéo thả),
 * nút X để XÓA, tay cầm ⣿ để kéo-thả nếu thích. Căn lề theo attr align (nút trên thanh công cụ).
 * HTML lưu ra do renderHTML của extension quyết định — NodeView chỉ là giao diện lúc soạn.
 */
export function ResizableImageView({ node, updateAttributes, selected, deleteNode, editor, getPos }: NodeViewProps) {
  const { src, alt, width, align } = node.attrs as { src: string; alt?: string; width?: string; align?: string }
  const imgRef = useRef<HTMLImageElement>(null)

  const startResize = (e: React.MouseEvent, corner: 'left' | 'right') => {
    e.preventDefault()
    e.stopPropagation()
    const img = imgRef.current
    const wrapper = img?.parentElement as HTMLElement | null
    if (!wrapper) return
    const parentW = (wrapper.parentElement as HTMLElement | null)?.clientWidth || wrapper.clientWidth
    const startX = e.clientX
    const startW = wrapper.clientWidth
    let finalPct = Math.round((startW / parentW) * 100)

    const onMove = (ev: MouseEvent) => {
      const delta = corner === 'right' ? ev.clientX - startX : startX - ev.clientX
      const newW = Math.max(60, Math.min(startW + delta, parentW))
      finalPct = Math.max(10, Math.min(100, Math.round((newW / parentW) * 100)))
      wrapper.style.width = finalPct + '%' // xem trước mượt (không tạo transaction từng bước)
    }
    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      updateAttributes({ width: finalPct + '%' }) // chốt 1 lần
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  // Chuyển ảnh lên/xuống 1 khối (dễ hơn kéo thả). Xóa node rồi chèn lại trước/sau khối kề.
  const moveImage = (dir: 'up' | 'down') => {
    if (typeof getPos !== 'function') return
    const pos = getPos()
    if (typeof pos !== 'number') return
    const { state } = editor.view
    const imgNode = state.doc.nodeAt(pos)
    if (!imgNode) return
    const from = pos
    const to = pos + imgNode.nodeSize
    if (dir === 'up') {
      const prev = state.doc.resolve(from).nodeBefore
      if (!prev) return
      const insertAt = from - prev.nodeSize
      editor
        .chain()
        .command(({ tr }) => {
          tr.delete(from, to).insert(insertAt, imgNode)
          return true
        })
        .run()
    } else {
      const next = state.doc.resolve(to).nodeAfter
      if (!next) return
      const insertAt = from + next.nodeSize
      editor
        .chain()
        .command(({ tr }) => {
          tr.delete(from, to).insert(insertAt, imgNode)
          return true
        })
        .run()
    }
  }

  const alignStyle: React.CSSProperties =
    align === 'left'
      ? { marginLeft: 0, marginRight: 'auto' }
      : align === 'right'
        ? { marginLeft: 'auto', marginRight: 0 }
        : { marginLeft: 'auto', marginRight: 'auto' }

  const ctrlBtn = 'flex h-6 w-6 items-center justify-center rounded text-white hover:bg-white/25'

  return (
    <NodeViewWrapper
      className="group relative my-3"
      style={{ ...alignStyle, width: width || 'fit-content', maxWidth: '100%' }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt={alt || ''}
        draggable={false}
        className={`block w-full rounded-lg ${selected ? 'outline outline-2 outline-primary' : ''}`}
      />

      {/* Cụm điều khiển: kéo-di-chuyển / lên / xuống / xóa (hiện khi hover hoặc chọn ảnh) */}
      <div
        contentEditable={false}
        className={`absolute -top-3 left-1 z-10 flex items-center gap-0.5 rounded-md bg-primary px-1 py-0.5 shadow transition-opacity ${
          selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      >
        <span data-drag-handle draggable title="Giữ và kéo để di chuyển" className={`${ctrlBtn} cursor-move`}>
          <GripVertical size={15} />
        </span>
        <button type="button" onClick={() => moveImage('up')} title="Chuyển lên trên" className={ctrlBtn}>
          <ChevronUp size={16} />
        </button>
        <button type="button" onClick={() => moveImage('down')} title="Chuyển xuống dưới" className={ctrlBtn}>
          <ChevronDown size={16} />
        </button>
        <button type="button" onClick={() => deleteNode()} title="Xóa ảnh" className={`${ctrlBtn} hover:bg-red-400`}>
          <X size={15} />
        </button>
        {width && <span className="px-1 text-[11px] text-white/90 select-none">{width}</span>}
      </div>

      {selected && (
        <>
          {/* Nắm góc để chỉnh kích thước */}
          <span
            onMouseDown={(e) => startResize(e, 'right')}
            className="absolute bottom-1.5 right-1.5 h-4 w-4 cursor-nwse-resize rounded-sm border-2 border-white bg-primary shadow"
            title="Kéo để chỉnh kích thước"
          />
          <span
            onMouseDown={(e) => startResize(e, 'left')}
            className="absolute bottom-1.5 left-1.5 h-4 w-4 cursor-nesw-resize rounded-sm border-2 border-white bg-primary shadow"
            title="Kéo để chỉnh kích thước"
          />
        </>
      )}
    </NodeViewWrapper>
  )
}
