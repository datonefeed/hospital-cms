'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'

export interface NewsTabCard {
  id: string
  slug: string
  title: string
  excerpt: string | null
  thumbnail: string | null
  pinned?: boolean
  categoryName: string | null
  categoryColor: string | null
  date: string
}

export interface NewsTabData {
  id: string
  label: string
  posts: NewsTabCard[]
}

export function NewsTabs({ title, tabs }: { title: string; tabs: NewsTabData[] }) {
  const usable = tabs.filter((t) => t.posts.length > 0)
  // Mặc định mở tab CHỨA bài ghim (nếu có) → tin ưu tiên hiện ngay, khỏi phải bấm tab.
  const pinnedTab = usable.findIndex((t) => t.posts.some((p) => p.pinned))
  const [active, setActive] = useState(pinnedTab >= 0 ? pinnedTab : 0)
  if (usable.length === 0) return null

  const activeTab = usable[Math.min(active, usable.length - 1)]

  return (
    <section className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4">
        {title && (
          <>
            <h2 className="text-3xl font-bold text-center mb-2">{title}</h2>
            <div className="w-24 h-1 bg-primary mx-auto mb-8" />
          </>
        )}

        {/* Thanh tab */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {usable.map((tab, i) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActive(i)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
                i === Math.min(active, usable.length - 1)
                  ? 'bg-primary text-white'
                  : 'bg-white text-gray-700 border border-gray-200 hover:border-primary hover:text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Bài viết của tab đang chọn */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {activeTab.posts.map((post) => (
            <Link
              key={post.id}
              href={`/tin-tuc/${post.slug}`}
              prefetch={false}
              className="block bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition"
            >
              <div className="relative aspect-video bg-gray-200">
                {post.thumbnail && <Image src={post.thumbnail} alt={post.title} fill className="object-cover" />}
              </div>
              <div className="p-4">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {post.pinned && (
                    <span className="inline-block bg-red-500 text-white text-xs font-semibold px-3 py-1 rounded">
                      Nổi bật
                    </span>
                  )}
                  {post.categoryName && (
                    <span
                      className="inline-block text-white text-xs font-semibold px-3 py-1 rounded"
                      style={{ backgroundColor: post.categoryColor || '#0066cc' }}
                    >
                      {post.categoryName}
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-base text-foreground mb-2 line-clamp-2">{post.title}</h3>
                {post.excerpt && <p className="text-sm text-gray-600 line-clamp-2 mb-2">{post.excerpt}</p>}
                <p className="text-xs text-gray-500">{post.date}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
