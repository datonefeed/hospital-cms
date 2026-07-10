'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { logActivity } from '@/lib/activity-log'
import type { MenuLinkType, MenuPosition } from '@/types'

export interface MenuItemFormData {
  menuId: string
  label: string
  linkType: MenuLinkType
  target?: string
  openInNewTab?: boolean
  icon?: string
  visible?: boolean
  parentId?: string | null
}

export async function getMenuByPosition(position: MenuPosition) {
  const menu = await prisma.menu.upsert({
    where: { position },
    update: {},
    create: { position },
    include: { items: { orderBy: { order: 'asc' } } },
  })
  return menu
}

/**
 * Trả về { error } thay vì throw: Next.js production build redact hết message của Error
 * ném ra từ Server Action (xem memory project_server_action_error_redaction).
 */
export async function createMenuItem(data: MenuItemFormData) {
  const label = data.label.trim()
  if (!label) return { error: 'Tên mục menu không được để trống' }

  const siblingCount = await prisma.menuItem.count({
    where: { menuId: data.menuId, parentId: data.parentId ?? null },
  })

  const item = await prisma.menuItem.create({
    data: {
      menuId: data.menuId,
      label,
      linkType: data.linkType,
      target: data.target,
      openInNewTab: data.openInNewTab ?? false,
      icon: data.icon,
      visible: data.visible ?? true,
      parentId: data.parentId ?? null,
      order: siblingCount,
    },
  })

  revalidatePath('/admin/menu')
  revalidatePath('/')
  return item
}

export async function updateMenuItem(id: string, data: Partial<MenuItemFormData>) {
  const item = await prisma.menuItem.update({
    where: { id },
    data: {
      ...(data.label !== undefined ? { label: data.label.trim() } : {}),
      ...(data.linkType !== undefined ? { linkType: data.linkType } : {}),
      ...(data.target !== undefined ? { target: data.target } : {}),
      ...(data.openInNewTab !== undefined ? { openInNewTab: data.openInNewTab } : {}),
      ...(data.icon !== undefined ? { icon: data.icon } : {}),
      ...(data.visible !== undefined ? { visible: data.visible } : {}),
      ...(data.parentId !== undefined ? { parentId: data.parentId } : {}),
    },
  })
  revalidatePath('/admin/menu')
  revalidatePath('/')
  return item
}

/** Chỉ an toàn ở cây tối đa 2 cấp (đúng ràng buộc UI menu-tree.tsx) — xóa hết con trực tiếp trước, rồi mới xóa mục cha. */
export async function deleteMenuItem(id: string) {
  const children = await prisma.menuItem.findMany({ where: { parentId: id }, select: { id: true } })
  if (children.length) {
    await prisma.menuItem.deleteMany({ where: { id: { in: children.map((c) => c.id) } } })
  }
  await prisma.menuItem.delete({ where: { id } })
  revalidatePath('/admin/menu')
  revalidatePath('/')
}

export async function reorderMenuItems(
  position: MenuPosition,
  items: { id: string; order: number; parentId: string | null }[],
) {
  await prisma.$transaction(
    items.map((item) =>
      prisma.menuItem.update({ where: { id: item.id }, data: { order: item.order, parentId: item.parentId } }),
    ),
  )
  await logActivity(`Đã sắp xếp lại menu ${position}`)
  revalidatePath('/admin/menu')
  revalidatePath('/')
}
