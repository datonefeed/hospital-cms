import type { MenuItem, MenuPosition } from '@prisma/client'
import { prisma } from './prisma'
import { getMenuByPosition } from '@/actions/menu.actions'

export interface PublicMenuItem {
  id: string
  label: string
  /** null với mục dạng GROUP (nhóm cha không có liên kết riêng) hoặc link nội bộ/bài viết chưa xác định được. */
  href: string | null
  openInNewTab: boolean
  children: PublicMenuItem[]
}

function resolveHref(item: MenuItem, postSlugById: Map<string, string>): string | null {
  switch (item.linkType) {
    case 'INTERNAL':
      if (!item.target) return null
      return item.target === 'trang-chu' ? '/' : `/${item.target}`
    case 'POST': {
      const slug = item.target ? postSlugById.get(item.target) : undefined
      return slug ? `/tin-tuc/${slug}` : null
    }
    case 'EXTERNAL':
      return item.target || null
    case 'GROUP':
    default:
      return null
  }
}

/** Lấy menu thật theo vị trí (HEADER/FOOTER/MOBILE), chỉ gồm mục visible, dựng thành cây tối đa 2 cấp. */
export async function getPublicMenu(position: MenuPosition): Promise<PublicMenuItem[]> {
  const menu = await getMenuByPosition(position)
  const visibleItems = menu.items.filter((item) => item.visible)

  const postIds = [...new Set(visibleItems.filter((i) => i.linkType === 'POST' && i.target).map((i) => i.target as string))]
  const posts = postIds.length
    ? await prisma.post.findMany({ where: { id: { in: postIds } }, select: { id: true, slug: true } })
    : []
  const postSlugById = new Map(posts.map((p) => [p.id, p.slug]))

  const buildTree = (parentId: string | null): PublicMenuItem[] =>
    visibleItems
      .filter((item) => item.parentId === parentId)
      .sort((a, b) => a.order - b.order)
      .map((item) => ({
        id: item.id,
        label: item.label,
        href: resolveHref(item, postSlugById),
        openInNewTab: item.openInNewTab,
        children: buildTree(item.id),
      }))

  return buildTree(null)
}
