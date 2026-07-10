'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'
import type { Menu, MenuItem as DbMenuItem, MenuLinkType, MenuPosition, Page, Post } from '@prisma/client'
import { MenuTree, type MenuItem as UiMenuItem } from '@/components/menu/menu-tree'
import { MenuEditForm } from '@/components/menu/menu-edit-form'
import { Button } from '@/components/ui/button'
import { ConfirmDeleteDialog } from '@/components/shared/confirm-delete-dialog'
import { createMenuItem, deleteMenuItem, reorderMenuItems, updateMenuItem } from '@/actions/menu.actions'

const MENU_POSITION_LABELS: Record<MenuPosition, string> = {
  HEADER: 'Menu chính (Header)',
  FOOTER: 'Menu Footer',
  MOBILE: 'Menu Mobile',
}

const LINK_TYPE_TO_UI: Record<MenuLinkType, UiMenuItem['type']> = {
  INTERNAL: 'internal',
  POST: 'post',
  EXTERNAL: 'external',
  GROUP: 'group',
}

const LINK_TYPE_FROM_UI: Record<UiMenuItem['type'], MenuLinkType> = {
  internal: 'INTERNAL',
  post: 'POST',
  external: 'EXTERNAL',
  group: 'GROUP',
}

function toUiItem(item: DbMenuItem): UiMenuItem {
  return {
    id: item.id,
    label: item.label,
    type: LINK_TYPE_TO_UI[item.linkType],
    target: item.target ?? undefined,
    openInNewTab: item.openInNewTab,
    icon: item.icon ?? undefined,
    order: item.order,
    parentId: item.parentId,
    visible: item.visible,
  }
}

interface MenuManagementProps {
  menus: Record<MenuPosition, Menu & { items: DbMenuItem[] }>
  pages: Page[]
  posts: Post[]
}

export function MenuManagement({ menus, pages, posts }: MenuManagementProps) {
  const router = useRouter()
  const [menuPosition, setMenuPosition] = useState<MenuPosition>('HEADER')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<UiMenuItem | null>(null)

  const currentMenu = menus[menuPosition]
  // useMemo giữ nguyên tham chiếu `items` giữa các lần render không liên quan (vd chọn mục, gõ form) —
  // chỉ đổi khi dữ liệu thật từ server thay đổi. MenuTree dựa vào tham chiếu này để biết khi nào cần
  // huỷ trạng thái kéo-thả đang dở dang (tránh bị "kẹt" nếu router.refresh() tới giữa lúc đang kéo).
  const items = useMemo(() => currentMenu.items.map(toUiItem), [currentMenu.items])

  const handlePositionChange = (position: MenuPosition) => {
    setMenuPosition(position)
    setSelectedId(null)
  }

  const handleReorder = async (newItems: UiMenuItem[]) => {
    try {
      await reorderMenuItems(
        menuPosition,
        newItems.map((item) => ({ id: item.id, order: item.order, parentId: item.parentId })),
      )
      router.refresh()
    } catch {
      toast.error('Không thể lưu thứ tự menu. Vui lòng thử lại.')
    }
  }

  const handleAddMenu = async () => {
    try {
      const created = await createMenuItem({
        menuId: currentMenu.id,
        label: 'Mục menu mới',
        linkType: 'GROUP',
        parentId: null,
      })
      if ('error' in created) {
        toast.error(created.error)
        return
      }
      setSelectedId(created.id)
      router.refresh()
    } catch {
      toast.error('Không thể thêm mục menu. Vui lòng thử lại.')
    }
  }

  const handleSaveItem = async (updatedItem: UiMenuItem) => {
    try {
      await updateMenuItem(updatedItem.id, {
        label: updatedItem.label,
        linkType: LINK_TYPE_FROM_UI[updatedItem.type],
        target: updatedItem.target,
        openInNewTab: updatedItem.openInNewTab,
        icon: updatedItem.icon,
        visible: updatedItem.visible,
        parentId: updatedItem.parentId,
      })
      toast.success('Đã lưu mục menu')
      router.refresh()
    } catch {
      toast.error('Không thể lưu mục menu. Vui lòng thử lại.')
    }
  }

  const handleDeleteRequest = (id: string) => {
    const target = items.find((item) => item.id === id)
    if (!target) return
    setDeleteTarget(target)
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    const id = deleteTarget.id
    try {
      await deleteMenuItem(id)
      toast.success(`Đã xóa mục "${deleteTarget.label}"`)
      setSelectedId((current) => (current === id ? null : current))
      router.refresh()
    } catch {
      toast.error('Không thể xóa mục menu. Vui lòng thử lại.')
    } finally {
      setDeleteTarget(null)
    }
  }

  const deleteChildCount = deleteTarget ? items.filter((item) => item.parentId === deleteTarget.id).length : 0
  const deleteMessage = deleteTarget
    ? deleteChildCount > 0
      ? `Xóa mục "${deleteTarget.label}" và ${deleteChildCount} mục con bên trong?`
      : `Xóa mục "${deleteTarget.label}"?`
    : ''

  const selectedItem = items.find((item) => item.id === selectedId) || null
  const pageOptions = pages.map((page) => ({ id: page.slug, name: page.name }))
  const postOptions = posts.map((post) => ({ id: post.id, title: post.title }))
  const parentOptions = items
    .filter((item) => item.parentId === null && item.id !== selectedItem?.id)
    .map((item) => ({ id: item.id, label: item.label }))
  const canHaveParent = selectedItem ? !items.some((item) => item.parentId === selectedItem.id) : true

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="text-2xl font-bold text-foreground">Quản lý Menu & Điều hướng</h1>
          <select
            value={menuPosition}
            onChange={(e) => handlePositionChange(e.target.value as MenuPosition)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            {(Object.keys(MENU_POSITION_LABELS) as MenuPosition[]).map((position) => (
              <option key={position} value={position}>
                {MENU_POSITION_LABELS[position]}
              </option>
            ))}
          </select>
        </div>
        <Button onClick={handleAddMenu} className="bg-blue-600 hover:bg-blue-700 text-white shrink-0">
          <Plus size={18} className="mr-2" />
          Thêm mục menu
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="mb-3 text-sm text-gray-700">
            <span className="font-medium">Cây menu:</span> kéo thả vào <span className="font-semibold">giữa</span> một
            mục để tạo menu con (viền xanh), hoặc vào <span className="font-semibold">mép trên/dưới</span> để đổi thứ
            tự (vạch xanh). Cách khác: chọn mục rồi đặt ô{' '}
            <span className="font-semibold">&quot;Cấp trên&quot;</span> ở khung bên phải.
          </div>
          <MenuTree
            key={menuPosition}
            items={items}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onReorder={handleReorder}
            onEdit={setSelectedId}
            onDelete={handleDeleteRequest}
          />
        </div>

        <div>
          <div className="mb-3 text-sm font-medium text-gray-700">Chi tiết mục menu</div>
          <MenuEditForm
            item={selectedItem}
            pages={pageOptions}
            posts={postOptions}
            parentOptions={parentOptions}
            canHaveParent={canHaveParent}
            onSave={handleSaveItem}
            onDelete={handleDeleteRequest}
          />
        </div>
      </div>

      <ConfirmDeleteDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        message={deleteMessage}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
