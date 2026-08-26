import Image from '@tiptap/extension-image'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { ResizableImageView } from '@/components/news/resizable-image-view'

/**
 * Ảnh có thể chỉnh KÍCH THƯỚC (width %) và CĂN LỀ (trái/giữa/phải).
 * - Trong editor: NẮM GÓC KÉO để resize (ResizableImageView) + nút căn lề trên thanh công cụ.
 * - Lưu dưới dạng inline style nên trang công khai (dangerouslySetInnerHTML) hiển thị đúng.
 */
export const RichImage = Image.extend({
  draggable: true, // cho phép kéo ảnh sang vị trí khác trong bài (qua tay cầm data-drag-handle)
  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageView)
  },
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        // vd '50%' -> style="width:50%"
        renderHTML: (attributes) => (attributes.width ? { style: `width: ${attributes.width}` } : {}),
        parseHTML: (element) => (element as HTMLElement).style.width || null,
      },
      align: {
        default: 'center',
        renderHTML: (attributes) => {
          const a = attributes.align || 'center'
          // Set CẢ hai margin để đè lớp mx-auto trên trang công khai (nếu chỉ set 1 bên sẽ bị kéo về giữa).
          const margin =
            a === 'left'
              ? 'margin-left:0;margin-right:auto'
              : a === 'right'
                ? 'margin-left:auto;margin-right:0'
                : 'margin-left:auto;margin-right:auto'
          return { style: `display:block;${margin}`, 'data-align': a }
        },
        parseHTML: (element) => (element as HTMLElement).getAttribute('data-align') || 'center',
      },
    }
  },
}).configure({ inline: false, allowBase64: false })
