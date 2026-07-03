import Link from 'next/link'
import { Edit } from 'lucide-react'
import type { Category, Post } from '@prisma/client'

interface RecentPostsProps {
  posts: (Post & { category: Category | null })[]
}

const statusStyles: Record<string, string> = {
  PUBLISHED: 'bg-green-100 text-green-800',
  DRAFT: 'bg-gray-100 text-gray-800',
  SCHEDULED: 'bg-orange-100 text-orange-800',
}

const statusLabels: Record<string, string> = {
  PUBLISHED: 'Đã đăng',
  DRAFT: 'Nháp',
  SCHEDULED: 'Lên lịch',
}

export function RecentPosts({ posts }: RecentPostsProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-900">Bài viết gần đây</h2>
      </div>
      {posts.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-gray-500">Chưa có bài viết nào.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Tiêu đề</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Danh mục</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Trạng thái</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Ngày đăng</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post, idx) => (
                <tr key={post.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-6 py-4 text-sm text-gray-900 font-medium max-w-xs truncate">{post.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{post.category?.name ?? '—'}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${statusStyles[post.status]}`}
                    >
                      {statusLabels[post.status]}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{post.createdAt.toLocaleDateString('vi-VN')}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href="/admin/posts"
                        className="inline-block p-1.5 text-gray-600 hover:bg-gray-200 rounded transition-colors"
                        title="Sửa"
                      >
                        <Edit size={18} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
