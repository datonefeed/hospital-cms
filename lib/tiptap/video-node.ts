import { Node, mergeAttributes } from '@tiptap/core'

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
