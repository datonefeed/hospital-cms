import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { TopBar } from '@/components/topbar'
import { Header } from '@/components/header'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { QuickActions } from '@/components/quick-actions'
import { getPosts, getCategories } from '@/actions/post.actions'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Tin tức - Sự kiện',
}

const PAGE_SIZE = 9

interface NewsListPageProps {
  searchParams: Promise<{ page?: string; category?: string }>
}

export default async function NewsListPage({ searchParams }: NewsListPageProps) {
  const { page: pageParam, category: categoryParam } = await searchParams
  const currentPage = Math.max(1, Number(pageParam) || 1)

  const categories = await getCategories()
  const activeCategory = categoryParam ? categories.find((c) => c.slug === categoryParam) : undefined

  const allPosts = await getPosts({ status: 'PUBLISHED', ...(activeCategory ? { categoryId: activeCategory.id } : {}) })
  const totalPages = Math.max(1, Math.ceil(allPosts.length / PAGE_SIZE))
  const posts = allPosts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  // Giữ nguyên bộ lọc chuyên mục khi phân trang.
  const pageHref = (p: number) =>
    activeCategory ? `/tin-tuc?category=${activeCategory.slug}&page=${p}` : `/tin-tuc?page=${p}`

  const chipBase = 'px-4 py-2 rounded-full text-sm font-medium border transition-colors whitespace-nowrap'
  const chipActive = 'bg-primary text-white border-primary'
  const chipIdle = 'border-gray-300 text-gray-700 hover:border-primary hover:text-primary'

  return (
    <main className="min-h-screen bg-background">
      <TopBar />
      <Header />
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-2">Tin tức - Sự kiện</h1>
        <p className="text-muted-foreground mb-8">
          {activeCategory ? `Chuyên mục: ${activeCategory.name}` : 'Cập nhật tin tức, thông báo và sự kiện mới nhất của bệnh viện'}
        </p>

        {/* Bộ lọc chuyên mục */}
        <div className="flex flex-wrap gap-2 mb-10">
          <Link href="/tin-tuc" prefetch={false} className={`${chipBase} ${!activeCategory ? chipActive : chipIdle}`}>
            Tất cả
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/tin-tuc?category=${c.slug}`}
              prefetch={false}
              className={`${chipBase} ${activeCategory?.id === c.id ? chipActive : chipIdle}`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        {posts.length === 0 ? (
          <p className="text-muted-foreground">Chưa có bài viết nào.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/tin-tuc/${post.slug}`}
                prefetch={false}
                className="block bg-gray-50 rounded-lg overflow-hidden hover:shadow-lg transition"
              >
                <div className="relative aspect-video bg-gray-200">
                  {post.thumbnail && <Image src={post.thumbnail} alt={post.title} fill className="object-cover" />}
                </div>
                <div className="p-4">
                  {post.category && (
                    <span
                      className="inline-block text-white text-xs font-semibold px-3 py-1 rounded mb-3"
                      style={{ backgroundColor: post.category.color }}
                    >
                      {post.category.name}
                    </span>
                  )}
                  <h3 className="font-bold text-lg text-foreground mb-2 line-clamp-2">{post.title}</h3>
                  {post.excerpt && <p className="text-sm text-gray-600 line-clamp-2 mb-3">{post.excerpt}</p>}
                  <p className="text-xs text-gray-500">
                    {(post.publishedAt ?? post.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-12">
            {Array.from({ length: totalPages }).map((_, i) => {
              const p = i + 1
              return (
                <Link
                  key={p}
                  href={pageHref(p)}
                  prefetch={false}
                  className={`w-9 h-9 flex items-center justify-center rounded-md text-sm font-medium transition-colors ${
                    p === currentPage
                      ? 'bg-primary text-white'
                      : 'border border-gray-300 text-gray-700 hover:border-primary hover:text-primary'
                  }`}
                >
                  {p}
                </Link>
              )
            })}
          </div>
        )}
      </div>

      <Footer />
      <QuickActions />
    </main>
  )
}
