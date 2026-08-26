import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TopBar } from '@/components/topbar'
import { Header } from '@/components/header'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { QuickActions } from '@/components/quick-actions'
import { getPostBySlug } from '@/actions/post.actions'
import { shareImage } from '@/lib/seo'

export const dynamic = 'force-dynamic'

interface PostPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  // Gọi notFound() ngay ở generateMetadata (không chỉ return {}) — nếu không, Next.js
  // có thể chốt status 200 ngay khi generateMetadata resolve thành công, trước khi
  // notFound() ở component trang chạy tới, khiến response 404 sai thành 200.
  if (!post) notFound()

  const title = post.seoTitle || post.title
  const description = post.seoDesc || post.excerpt || undefined
  const image = post.thumbnail || (await shareImage())

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: image ? [{ url: image }] : undefined,
      type: 'article',
    },
  }
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound()

  return (
    <main className="min-h-screen bg-background">
      <TopBar />
      <Header />
      <Navigation />

      <article className="max-w-3xl mx-auto px-4 py-12">
        {post.category && (
          <span
            className="inline-block text-white text-xs font-semibold px-3 py-1 rounded mb-4"
            style={{ backgroundColor: post.category.color }}
          >
            {post.category.name}
          </span>
        )}

        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">{post.title}</h1>

        <p className="text-sm text-gray-500 mb-8">
          {(post.publishedAt ?? post.createdAt).toLocaleDateString('vi-VN')}
        </p>

        {post.thumbnail && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.thumbnail} alt={post.title} className="w-full rounded-lg mb-8 object-cover" />
        )}

        <div
          className={
            'max-w-none text-gray-700 leading-relaxed ' +
            '[&_p]:mb-4 ' +
            '[&_h1]:text-3xl [&_h1]:font-bold [&_h1]:mt-8 [&_h1]:mb-4 ' +
            '[&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-4 ' +
            '[&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mt-6 [&_h3]:mb-3 ' +
            '[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul]:space-y-1 ' +
            '[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_ol]:space-y-1 ' +
            '[&_a]:text-primary [&_a]:underline [&_strong]:font-semibold ' +
            // Ảnh chèn trong bài: responsive, không tràn khung, căn giữa
            '[&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-lg [&_img]:my-4 [&_img]:mx-auto ' +
            '[&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-gray-600 [&_blockquote]:my-4 ' +
            '[&_pre]:bg-gray-100 [&_pre]:rounded-lg [&_pre]:p-4 [&_pre]:overflow-x-auto [&_pre]:my-4 ' +
            '[&_table]:w-full [&_table]:my-4 [&_table]:border-collapse [&_td]:border [&_td]:border-gray-300 [&_td]:p-2 [&_th]:border [&_th]:border-gray-300 [&_th]:p-2 [&_th]:bg-gray-50 ' +
            // Video YouTube nhúng: full width, tỉ lệ 16:9
            '[&_iframe]:w-full [&_iframe]:aspect-video [&_iframe]:rounded-lg [&_iframe]:my-4 ' +
            // Video tải lên (HTML5) + đường kẻ ngang + tô nền chữ
            '[&_video]:w-full [&_video]:rounded-lg [&_video]:my-4 [&_hr]:my-6 [&_hr]:border-gray-300'
          }
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-10 pt-6 border-t border-gray-200">
            {post.tags.map(({ tag }) => (
              <span key={tag.id} className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
                #{tag.name}
              </span>
            ))}
          </div>
        )}
      </article>

      <Footer />
      <QuickActions />
    </main>
  )
}
