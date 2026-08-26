import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, CalendarDays } from 'lucide-react'
import type { Category, Post } from '@prisma/client'

type PostWithCategory = Post & { category: Category | null }

/** Tin nổi bật: 1 bài LỚN bên trái + danh sách bài bên phải. Bài ghim/mới nhất làm bài lớn. */
export function FeaturedNews({
  title,
  showViewAll,
  posts,
}: {
  title: string
  showViewAll: boolean
  posts: PostWithCategory[]
}) {
  if (posts.length === 0) return null
  const [featured, ...rest] = posts
  const list = rest.slice(0, 4)

  const fmtDate = (p: PostWithCategory) => (p.publishedAt ?? p.createdAt).toLocaleDateString('vi-VN')

  return (
    <section className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            {title && <h2 className="text-3xl font-bold text-foreground">{title}</h2>}
            <div className="w-16 h-1 bg-primary mt-3 rounded-full" />
          </div>
          {showViewAll && (
            <Link
              href="/tin-tuc"
              prefetch={false}
              className="text-primary font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all"
            >
              Xem tất cả <ArrowRight size={16} />
            </Link>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Bài LỚN (trái) */}
          <Link
            href={`/tin-tuc/${featured.slug}`}
            prefetch={false}
            className="group block bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition"
          >
            <div className="relative aspect-[16/10] bg-gray-200 overflow-hidden">
              {featured.thumbnail && (
                <Image
                  src={featured.thumbnail}
                  alt={featured.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              )}
              {featured.category && (
                <span
                  className="absolute top-4 left-4 text-white text-xs font-semibold px-3 py-1 rounded-full"
                  style={{ backgroundColor: featured.category.color }}
                >
                  {featured.category.name}
                </span>
              )}
            </div>
            <div className="p-5">
              <h3 className="text-xl font-bold text-foreground mb-2 line-clamp-2 transition group-hover:text-primary">
                {featured.title}
              </h3>
              <p className="text-xs text-gray-500 flex items-center gap-1 mb-3">
                <CalendarDays size={14} /> {fmtDate(featured)}
              </p>
              {featured.excerpt && <p className="text-sm text-gray-600 line-clamp-3">{featured.excerpt}</p>}
            </div>
          </Link>

          {/* Danh sách (phải) */}
          <div className="flex flex-col gap-4">
            {list.map((post) => (
              <Link
                key={post.id}
                href={`/tin-tuc/${post.slug}`}
                prefetch={false}
                className="group flex gap-4 bg-white rounded-xl p-3 shadow-sm hover:shadow-md transition"
              >
                <div className="relative w-32 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
                  {post.thumbnail && (
                    <Image
                      src={post.thumbnail}
                      alt={post.title}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  {post.category && <span className="text-xs font-semibold text-primary mb-1">{post.category.name}</span>}
                  <h4 className="font-semibold text-foreground text-sm line-clamp-2 transition group-hover:text-primary">
                    {post.title}
                  </h4>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <CalendarDays size={13} /> {fmtDate(post)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
