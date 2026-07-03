'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import type { Page } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ConfirmDeleteDialog } from '@/components/shared/confirm-delete-dialog'
import {
  Eye,
  Edit2,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Plus,
  FileText,
  Home,
  LayoutGrid,
  Building2,
  Stethoscope,
  Mail,
  Check,
  type LucideIcon,
} from 'lucide-react'
import { createPage, deletePage, publishPage, unpublishPage } from '@/actions/page.actions'
import { PAGE_TEMPLATES, TEMPLATE_CATEGORY_ORDER } from '@/lib/page-templates'

/** Icon minh hoạ cho từng template card (map theo id — giữ page-templates.ts thuần dữ liệu, không JSX). */
const TEMPLATE_ICONS: Record<string, LucideIcon> = {
  blank: FileText,
  'home-full': Home,
  'home-classic': LayoutGrid,
  about: Building2,
  'about-simple': Building2,
  services: Stethoscope,
  'services-simple': Stethoscope,
  contact: Mail,
}

type PageRow = Page & { _count: { sections: number } }

interface PagesListProps {
  pages: PageRow[]
}

export function PagesList({ pages }: PagesListProps) {
  const router = useRouter()
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState('blank')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)

  const [deleteTarget, setDeleteTarget] = useState<PageRow | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const totalPages = Math.ceil(pages.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const displayedPages = pages.slice(startIndex, startIndex + itemsPerPage)

  const handleCreate = async () => {
    if (!newName.trim()) return
    setCreating(true)
    setCreateError(null)
    try {
      const result = await createPage({ name: newName.trim(), template: selectedTemplate })
      if ('error' in result) {
        setCreateError(result.error)
        return
      }
      setCreateOpen(false)
      setNewName('')
      setSelectedTemplate('blank')
      router.push(`/admin/pages/edit?id=${result.id}`)
    } catch {
      setCreateError('Có lỗi xảy ra, vui lòng thử lại.')
    } finally {
      setCreating(false)
    }
  }

  const toggleStatus = async (page: PageRow) => {
    setBusyId(page.id)
    try {
      if (page.status === 'PUBLISHED') {
        await unpublishPage(page.id)
        toast.success(`Đã gỡ xuất bản trang "${page.name}"`)
      } else {
        await publishPage(page.id)
        toast.success(`Đã xuất bản trang "${page.name}"`)
      }
      router.refresh()
    } catch {
      toast.error('Không thể cập nhật trạng thái trang. Vui lòng thử lại.')
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deletePage(deleteTarget.id)
      toast.success(`Đã xóa trang "${deleteTarget.name}"`)
      router.refresh()
    } catch {
      toast.error('Không thể xóa trang. Vui lòng thử lại.')
    }
  }

  const handlePreview = (page: PageRow) => {
    window.open(page.slug === 'trang-chu' ? '/' : `/${page.slug}`, '_blank')
  }

  return (
    <div className="space-y-6">
      {/* Header with title and button */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Quản lý Landing Page</h1>
        <Button
          onClick={() => {
            setCreateError(null)
            setSelectedTemplate('blank')
            setNewName('')
            setCreateOpen(true)
          }}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus size={16} className="mr-1.5" />
          Tạo trang mới
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Tên trang</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Đường dẫn (slug)</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Số section</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Trạng thái</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Ngày cập nhật</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {displayedPages.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-muted-foreground">
                    Chưa có trang nào. Nhấn "Tạo trang mới" để bắt đầu.
                  </td>
                </tr>
              ) : (
                displayedPages.map((page) => (
                  <tr
                    key={page.id}
                    className="border-b border-border hover:bg-secondary/20 transition-colors last:border-0"
                  >
                    <td className="px-6 py-4 text-sm text-foreground font-medium">{page.name}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{page.slug}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{page._count.sections}</td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                          page.status === 'PUBLISHED'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {page.status === 'PUBLISHED' ? 'Đang hiển thị' : 'Ẩn'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {page.updatedAt.toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/pages/edit?id=${page.id}`}>
                          <Button size="sm" variant="outline" className="h-8 w-8 p-0" title="Chỉnh sửa">
                            <Edit2 size={16} />
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 w-8 p-0"
                          title="Xem trước"
                          onClick={() => handlePreview(page)}
                        >
                          <Eye size={16} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          onClick={() => toggleStatus(page)}
                          disabled={busyId === page.id}
                          title={page.status === 'PUBLISHED' ? 'Ẩn trang' : 'Hiển thị trang'}
                        >
                          {page.status === 'PUBLISHED' ? (
                            <ToggleRight size={16} className="text-green-600" />
                          ) : (
                            <ToggleLeft size={16} className="text-gray-400" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="h-8 w-8 p-0"
                          onClick={() => setDeleteTarget(page)}
                          title="Xóa"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Trước
          </Button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <Button
              key={num}
              variant={currentPage === num ? 'default' : 'outline'}
              onClick={() => setCurrentPage(num)}
              className="min-w-10"
            >
              {num}
            </Button>
          ))}

          <Button
            variant="outline"
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Tiếp
          </Button>
        </div>
      )}

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Tạo trang mới</DialogTitle>
            <DialogDescription>
              Chọn một mẫu bố cục để tạo sẵn các section, hoặc bắt đầu từ trang trống. Đặt tên trang bên dưới, đường
              dẫn (slug) sẽ được tự động sinh ra.
            </DialogDescription>
          </DialogHeader>

          {/* Bước 1: chọn template — nhóm theo loại trang */}
          <div className="space-y-5">
            <Label className="text-sm font-medium">Chọn mẫu bố cục</Label>
            {TEMPLATE_CATEGORY_ORDER.map((category) => {
              const templates = PAGE_TEMPLATES.filter((t) => t.category === category)
              if (templates.length === 0) return null
              return (
                <div key={category}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                    {category}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {templates.map((template) => {
                      const Icon = TEMPLATE_ICONS[template.id] ?? FileText
                      const isSelected = selectedTemplate === template.id
                      return (
                        <button
                          key={template.id}
                          type="button"
                          onClick={() => setSelectedTemplate(template.id)}
                          aria-pressed={isSelected}
                          className={`relative text-left rounded-lg border p-4 transition-colors ${
                            isSelected
                              ? 'border-primary ring-2 ring-primary/30 bg-primary/5'
                              : 'border-border hover:border-primary/50 hover:bg-secondary/30'
                          }`}
                        >
                          {isSelected && (
                            <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
                              <Check size={13} />
                            </span>
                          )}
                          <div className="flex items-start gap-3">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                                isSelected ? 'bg-primary text-white' : 'bg-secondary text-foreground'
                              }`}
                            >
                              <Icon size={20} />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-sm text-foreground">{template.name}</p>
                              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                {template.description}
                              </p>
                            </div>
                          </div>
                          {template.previewSections.length > 0 ? (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {template.previewSections.map((label) => (
                                <span
                                  key={label}
                                  className="inline-flex items-center rounded bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                                >
                                  {label}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="mt-3 text-[11px] italic text-muted-foreground">Không có section nào</p>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Bước 2: tên trang */}
          <div>
            <Label htmlFor="new-page-name">Tên trang</Label>
            <Input
              id="new-page-name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="VD: Giới thiệu"
              className="mt-1.5"
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />
            {createError && <p className="mt-1.5 text-sm text-red-600">{createError}</p>}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleCreate} disabled={!newName.trim() || creating}>
              {creating ? 'Đang tạo...' : 'Tạo trang'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        message={`Bạn có chắc muốn xóa trang "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
      />
    </div>
  )
}
