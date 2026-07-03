'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import type { Category, Post } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { ConfirmDeleteDialog } from '@/components/shared/confirm-delete-dialog'
import { Plus, Edit2, Eye, Trash2, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { deletePost } from '@/actions/post.actions'

type PostRow = Post & { category: Category | null }

interface ArticlesManagementProps {
  posts: PostRow[]
  categories: Category[]
}

const statusColors: Record<string, { bg: string; text: string }> = {
  PUBLISHED: { bg: 'bg-green-100', text: 'text-green-700' },
  DRAFT: { bg: 'bg-gray-100', text: 'text-gray-700' },
  SCHEDULED: { bg: 'bg-blue-100', text: 'text-blue-700' },
}

const statusLabels: Record<string, string> = {
  PUBLISHED: 'Đã đăng',
  DRAFT: 'Nháp',
  SCHEDULED: 'Lên lịch',
}

export function ArticlesManagement({ posts, categories }: ArticlesManagementProps) {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTab, setSelectedTab] = useState<'all' | 'PUBLISHED' | 'DRAFT' | 'SCHEDULED'>('all')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState<PostRow | null>(null)
  const itemsPerPage = 10

  const filteredArticles = posts.filter((post) => {
    if (selectedTab !== 'all' && post.status !== selectedTab) return false
    if (searchTerm && !post.title.toLowerCase().includes(searchTerm.toLowerCase())) return false
    if (selectedCategory !== 'all' && post.categoryId !== selectedCategory) return false
    return true
  })

  const totalPages = Math.ceil(filteredArticles.length / itemsPerPage)
  const displayedArticles = filteredArticles.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const counts = {
    all: posts.length,
    PUBLISHED: posts.filter((a) => a.status === 'PUBLISHED').length,
    DRAFT: posts.filter((a) => a.status === 'DRAFT').length,
    SCHEDULED: posts.filter((a) => a.status === 'SCHEDULED').length,
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deletePost(deleteTarget.id)
      toast.success(`Đã xóa bài viết "${deleteTarget.title}"`)
      router.refresh()
    } catch {
      toast.error('Không thể xóa bài viết. Vui lòng thử lại.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Quản lý Bài viết</h1>
        <Link href="/admin/posts/new">
          <Button className="bg-primary hover:bg-primary/90 text-white flex items-center gap-2">
            <Plus size={18} />
            Viết bài mới
          </Button>
        </Link>
      </div>

      <div>
        {/* Filter Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <div className="flex gap-8">
            {[
              { key: 'all' as const, label: 'Tất cả', count: counts.all },
              { key: 'PUBLISHED' as const, label: 'Đã đăng', count: counts.PUBLISHED },
              { key: 'DRAFT' as const, label: 'Nháp', count: counts.DRAFT },
              { key: 'SCHEDULED' as const, label: 'Lên lịch', count: counts.SCHEDULED },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setSelectedTab(tab.key)
                  setCurrentPage(1)
                }}
                className={`pb-3 px-1 font-medium text-sm whitespace-nowrap border-b-2 transition-colors ${
                  selectedTab === tab.key
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-600 hover:text-gray-800'
                }`}
              >
                {tab.label} <span className="text-gray-500">({tab.count})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 flex gap-4 flex-wrap">
          <div className="flex-1 min-w-64 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm theo tiêu đề..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value)
              setCurrentPage(1)
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white text-gray-700"
          >
            <option value="all">Tất cả chuyên mục</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Articles Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 w-24">Ảnh</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 flex-1">Tiêu đề</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 w-32">Chuyên mục</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 w-20">Lượt xem</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 w-20">Trạng thái</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 w-24">Ngày</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 w-20">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {displayedArticles.length > 0 ? (
                  displayedArticles.map((article) => (
                    <tr key={article.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        {article.thumbnail ? (
                          <img src={article.thumbnail} alt={article.title} className="w-20 h-20 object-cover rounded" />
                        ) : (
                          <div className="w-20 h-20 rounded bg-gray-100 flex items-center justify-center text-xs text-gray-400">
                            Chưa có ảnh
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 line-clamp-1">{article.title}</p>
                          {article.excerpt && <p className="text-sm text-gray-500 line-clamp-1">{article.excerpt}</p>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {article.category ? (
                          <span
                            className="inline-block px-3 py-1 rounded-full text-xs font-medium"
                            style={{ backgroundColor: `${article.category.color}1a`, color: article.category.color }}
                          >
                            {article.category.name}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{article.views.toLocaleString('vi-VN')}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                            statusColors[article.status].bg
                          } ${statusColors[article.status].text}`}
                        >
                          {statusLabels[article.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {article.createdAt.toLocaleDateString('vi-VN')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <Link href={`/admin/posts/new?id=${article.id}`}>
                            <Button size="sm" variant="outline" className="h-8 w-8 p-0" title="Sửa">
                              <Edit2 size={16} />
                            </Button>
                          </Link>
                          <Link href={`/tin-tuc/${article.slug}`} target="_blank" prefetch={false}>
                            <Button size="sm" variant="outline" className="h-8 w-8 p-0" title="Xem (khả dụng sau Phase 5)">
                              <Eye size={16} />
                            </Button>
                          </Link>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700 border-red-200"
                            title="Xóa"
                            onClick={() => setDeleteTarget(article)}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                      Không tìm thấy bài viết
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {filteredArticles.length > 0 && (
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Hiển thị {(currentPage - 1) * itemsPerPage + 1} đến{' '}
              {Math.min(currentPage * itemsPerPage, filteredArticles.length)}/{filteredArticles.length} bài viết
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1"
              >
                <ChevronLeft size={16} />
                Trước
              </Button>

              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }).map((_, i) => {
                  const pageNum = i + 1
                  if (totalPages <= 5 || Math.abs(pageNum - currentPage) <= 1) {
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 rounded text-sm font-medium transition-colors ${
                          currentPage === pageNum
                            ? 'bg-primary text-white'
                            : 'border border-gray-300 text-gray-700 hover:border-primary hover:text-primary'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  } else if (pageNum === 2 || pageNum === totalPages - 1) {
                    return <span key={pageNum}>...</span>
                  }
                  return null
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1"
              >
                Sau
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDeleteDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        message={`Bạn có chắc muốn xóa bài viết "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
      />
    </div>
  )
}
