'use client'

import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { X } from 'lucide-react'

/** Hiển thị video tải lên trong editor, kèm nút X để xóa dễ dàng (bấm vào video là điều khiển phát). */
export function VideoView({ node, deleteNode, selected }: NodeViewProps) {
  const { src } = node.attrs as { src: string }
  return (
    <NodeViewWrapper className="group relative my-4">
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        src={src}
        controls
        preload="metadata"
        className={`block w-full rounded-lg ${selected ? 'outline outline-2 outline-primary' : ''}`}
      />
      <button
        type="button"
        onClick={() => deleteNode()}
        contentEditable={false}
        title="Xóa video"
        className={`absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow transition-opacity hover:bg-red-600 ${
          selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      >
        <X size={13} />
      </button>
    </NodeViewWrapper>
  )
}
