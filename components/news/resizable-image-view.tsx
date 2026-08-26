'use client'

import { useRef } from 'react'
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { GripVertical, X } from 'lucide-react'

/**
 * Hiển thị ảnh trong editor có NẮM GÓC KÉO để chỉnh kích thước trực tiếp.
 * Kéo góc phải/trái dưới -> đổi width (%). Căn lề theo attr align (nút trên thanh công cụ).
 * Lưu ý: HTML lưu ra vẫn do renderHTML của extension quyết định (style width + margin),
 * NodeView chỉ là giao diện lúc soạn.
 */
export function ResizableImageView({ node, updateAttributes, selected, deleteNode }: NodeViewProps) {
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

  const alignStyle: React.CSSProperties =
    align === 'left'
      ? { marginLeft: 0, marginRight: 'auto' }
      : align === 'right'
        ? { marginLeft: 'auto', marginRight: 0 }
        : { marginLeft: 'auto', marginRight: 'auto' }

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
      {/* Tay cầm KÉO DI CHUYỂN ảnh (nắm vào đây kéo lên/xuống giữa các đoạn). Hiện khi hover/chọn. */}
      <span
        data-drag-handle
        draggable
        contentEditable={false}
        title="Kéo để di chuyển ảnh"
        className={`absolute -top-3 left-1 z-10 flex items-center gap-1 rounded bg-primary px-1.5 py-0.5 text-[11px] text-white shadow cursor-move select-none transition-opacity ${
          selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      >
        <GripVertical size={12} /> Kéo để di chuyển{width ? ` · ${width}` : ''}
      </span>

      {/* Nút XÓA ảnh */}
      <button
        type="button"
        onClick={() => deleteNode()}
        contentEditable={false}
        title="Xóa ảnh"
        className={`absolute -top-3 right-1 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow transition-opacity hover:bg-red-600 ${
          selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      >
        <X size={13} />
      </button>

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
