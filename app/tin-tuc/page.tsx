import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { TopBar } from '@/components/topbar'
import { Header } from '@/components/header'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { getPosts } from '@/actions/post.actions'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Tin tức - Sự kiện',
}

const PAGE_SIZE = 9

interface NewsListPageProps {
  searchParams: Promise<{ page?: string }>
}

export default async function NewsListPage({ searchParams }: NewsListPageProps) {
  const { page: pageParam } = await searchParams
  const currentPage = Math.max(1, Number(pageParam) || 1)

  const allPosts = await getPosts({ status: 'PUBLISHED' })
  const totalPages = Math.max(1, Math.ceil(allPosts.length / PAGE_SIZE))
  const posts = allPosts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <main className="min-h-screen bg-background">
      <TopBar />
      <Header />
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-10">Tin tức - Sự kiện</h1>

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
                  href={`/tin-tuc?page=${p}`}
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
    </main>
  )
}
