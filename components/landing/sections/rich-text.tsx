import type { RichTextConfig } from '@/types'

/**
 * Bài viết dài dạng HTML (full-width, dễ đọc) — dùng cho trang giới thiệu khoa/phòng.
 * Nội dung là HTML (từ soạn thảo hoặc import từ Word). Ảnh trong bài tự co giãn responsive.
 */
export function RichText({ config }: { config: RichTextConfig }) {
  if (!config.content) return null
  return (
    <section className="bg-white py-12">
      <div className="max-w-4xl mx-auto px-4">
        {config.title && (
          <>
            <h2 className="text-3xl font-bold text-center mb-2">{config.title}</h2>
            <div className="w-24 h-1 bg-primary mx-auto mb-10" />
          </>
        )}
        <div
          className={
            'leading-relaxed text-gray-700 ' +
            '[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-primary [&_h1]:mt-8 [&_h1]:mb-4 [&_h1]:text-center ' +
            '[&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-primary [&_h2]:mt-8 [&_h2]:mb-3 ' +
            '[&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground [&_h3]:mt-6 [&_h3]:mb-2 ' +
            '[&_p]:mb-4 [&>p:first-child]:text-center [&>p:first-child]:text-xl [&>p:first-child]:font-bold [&>p:first-child]:text-primary ' +
            '[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul]:space-y-1 ' +
            '[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_ol]:space-y-1 ' +
            '[&_a]:text-primary [&_a]:underline ' +
            '[&_strong]:font-semibold ' +
            // Ảnh: giới hạn chiều cao ~340px, căn giữa (tránh trang quá dài)
            '[&_img]:rounded-lg [&_img]:mx-auto [&_img]:my-3 [&_img]:max-w-full [&_img]:w-auto [&_img]:max-h-[340px] ' +
            // Bảng (Word bọc ảnh): bỏ viền, căn giữa; chú thích ảnh nhỏ, xám
            '[&_table]:w-full [&_table]:my-3 ' +
            '[&_td]:p-1 [&_td]:text-center [&_td]:align-middle [&_td]:text-sm [&_td]:text-gray-500 ' +
            '[&_th]:p-1 [&_th]:text-center [&_th]:align-middle ' +
            '[&_colgroup]:hidden'
          }
          dangerouslySetInnerHTML={{ __html: config.content }}
        />
      </div>
    </section>
  )
}
