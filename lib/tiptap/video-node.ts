import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { VideoView } from '@/components/news/video-view'

/**
 * Node VIDEO tải lên (HTML5 <video controls>). Dùng cho video upload từ máy.
 * (Video YouTube dùng extension Youtube riêng — nhúng theo link.)
 */
export const Video = Node.create({
  name: 'video',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      src: { default: null },
    }
  },

  parseHTML() {
    return [{ tag: 'video[src]' }]
  },

  addNodeView() {
    return ReactNodeViewRenderer(VideoView)
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'video',
      mergeAttributes(HTMLAttributes, {
        controls: 'true',
        preload: 'metadata',
        class: 'w-full rounded-lg my-4',
      }),
    ]
  },
})
