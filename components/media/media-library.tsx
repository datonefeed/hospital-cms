'use client'

import { useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import type { Media } from '@prisma/client'
import { UploadZone, type UploadZoneHandle } from '@/components/media/upload-zone'
import { MediaToolbar } from '@/components/media/media-toolbar'
import { MediaGrid } from '@/components/media/media-grid'
import { MediaDetailsPanel } from '@/components/media/media-details-panel'
import { BulkActionBar } from '@/components/media/bulk-action-bar'
import { ConfirmDeleteDialog } from '@/components/shared/confirm-delete-dialog'
import { deleteMedia, deleteManyMedia, updateMedia } from '@/actions/media.actions'

type UiType = 'image' | 'video' | 'pdf'

function toUiType(type: Media['type']): UiType {
  if (type === 'IMAGE') return 'image'
  if (type === 'VIDEO') return 'video'
  return 'pdf'
}

function toUiItem(m: Media) {
  return {
    id: m.id,
    name: m.filename,
    type: toUiType(m.type),
    thumbnail: m.type === 'IMAGE' ? m.url : undefined,
    size: m.size,
    width: m.width ?? undefined,
    height: m.height ?? undefined,
    uploadDate: m.createdAt.toLocaleDateString('vi-VN'),
    url: m.url,
    altText: m.alt ?? '',
    usedInPages: [] as Array<{ name: string; id: string }>,
  }
}

interface MediaLibraryProps {
  initialMedia: Media[]
}

export function MediaLibrary({ initialMedia }: MediaLibraryProps) {
  const router = useRouter()
  const uploadZoneRef = useRef<UploadZoneHandle>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'images' | 'videos' | 'pdf'>('all')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)

  const mediaItems = useMemo(() => initialMedia.map(toUiItem), [initialMedia])

  const filteredItems = useMemo(() => {
    return mediaItems.filter((item) => {
      const matchesType =
        filterType === 'all' ||
        (filterType === 'images' && item.type === 'image') ||
        (filterType === 'videos' && item.type === 'video') ||
        (filterType === 'pdf' && item.type === 'pdf')
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesType && matchesSearch
    })
  }, [filterType, searchQuery, mediaItems])

  const handleSelect = (id: string) => {
    const newSelected = new Set(selectedIds)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedIds(newSelected)
  }

  const handleDeleteConfirmed = async () => {
    if (!deleteTarget) return
    try {
      await deleteMedia(deleteTarget)
      setSelectedIds((prev) => {
        const newSet = new Set(prev)
        newSet.delete(deleteTarget)
        return newSet
      })
      setSelectedItemId(null)
      toast.success('Đã xóa file')
      router.refresh()
    } catch {
      toast.error('Không thể xóa file. Vui lòng thử lại.')
    } finally {
      setDeleteTarget(null)
    }
  }

  const handleBulkDeleteConfirmed = async () => {
    try {
      await deleteManyMedia([...selectedIds])
      toast.success(`Đã xóa ${selectedIds.size} file`)
      setSelectedIds(new Set())
      setSelectedItemId(null)
      router.refresh()
    } catch {
      toast.error('Không thể xóa các file đã chọn. Vui lòng thử lại.')
    } finally {
      setBulkDeleteOpen(false)
    }
  }

  const handleSave = async (id: string, data: { filename?: string; alt?: string }) => {
    try {
      await updateMedia(id, data)
      router.refresh()
    } catch {
      toast.error('Không thể lưu thay đổi. Vui lòng thử lại.')
    }
  }

  const selectedItem = selectedItemId ? filteredItems.find((item) => item.id === selectedItemId) ?? mediaItems.find((item) => item.id === selectedItemId) : undefined

  return (
    <div className="space-y-6 pb-20">
      <MediaToolbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filterType={filterType}
        onFilterChange={setFilterType}
        onUploadClick={() => uploadZoneRef.current?.open()}
      />

      <UploadZone ref={uploadZoneRef} onUploadComplete={() => router.refresh()} />

      <MediaGrid
        items={filteredItems}
        selectedIds={selectedIds}
        onSelect={handleSelect}
        onItemClick={setSelectedItemId}
        viewMode={viewMode}
      />

      <MediaDetailsPanel
        isOpen={!!selectedItemId}
        onClose={() => setSelectedItemId(null)}
        file={selectedItem}
        onDelete={setDeleteTarget}
        onSave={handleSave}
      />

      <BulkActionBar
        selectedCount={selectedIds.size}
        onDelete={() => setBulkDeleteOpen(true)}
        onClose={() => setSelectedIds(new Set())}
      />

      <ConfirmDeleteDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        message={`Bạn có chắc muốn xóa file "${mediaItems.find((m) => m.id === deleteTarget)?.name}"?`}
        onConfirm={handleDeleteConfirmed}
      />

      <ConfirmDeleteDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        message={`Bạn có chắc muốn xóa ${selectedIds.size} file đã chọn?`}
        onConfirm={handleBulkDeleteConfirmed}
      />
    </div>
  )
}
