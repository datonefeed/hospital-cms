import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'
import type { Category, Post } from '@prisma/client'

type PostWithCategory = Post & { category: Category | null }

interface NewsListProps {
  title: string
  showViewAll: boolean
  posts: PostWithCategory[]
}

export function NewsList({ title, showViewAll, posts }: NewsListProps) {
  if (posts.length === 0) return null

  return (
    <section className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-12">
          {title && <h2 className="text-3xl font-bold">{title}</h2>}
          {showViewAll && (
            <Link href="/tin-tuc" prefetch={false}>
              <Button variant="outline" className="text-primary border-primary hover:bg-primary hover:text-white flex items-center gap-2">
                Xem tất cả
                <ArrowRight size={18} />
              </Button>
            </Link>
          )}
        </div>

        <div className="grid gap-6">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/tin-tuc/${post.slug}`}
              prefetch={false}
              className="flex gap-6 bg-gray-50 rounded-lg overflow-hidden hover:shadow-lg transition"
            >
              <div className="relative w-40 h-40 flex-shrink-0 bg-gray-200">
                {post.thumbnail && <Image src={post.thumbnail} alt={post.title} fill className="object-cover" />}
              </div>

              <div className="flex-1 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    {post.pinned && (
                      <span className="inline-block bg-red-500 text-white text-xs font-semibold px-3 py-1 rounded">
                        Nổi bật
                      </span>
                    )}
                    {post.category && (
                      <span
                        className="inline-block text-white text-xs font-semibold px-3 py-1 rounded"
                        style={{ backgroundColor: post.category.color }}
                      >
                        {post.category.name}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2 line-clamp-2">{post.title}</h3>
                  {post.excerpt && <p className="text-sm text-gray-600 text-muted-foreground mb-3 line-clamp-2">{post.excerpt}</p>}
                </div>
                <p className="text-xs text-gray-500">
                  {(post.publishedAt ?? post.createdAt).toLocaleDateString('vi-VN')}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
