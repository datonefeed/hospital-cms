import type { MenuPosition } from '@prisma/client'
import { getMenuByPosition } from '@/actions/menu.actions'
import { getPages } from '@/actions/page.actions'
import { getPosts } from '@/actions/post.actions'
import { MenuManagement } from '@/components/menu/menu-management'

export const dynamic = 'force-dynamic'

export default async function MenuManagementPage() {
  const [header, footer, mobile, pages, posts] = await Promise.all([
    getMenuByPosition('HEADER'),
    getMenuByPosition('FOOTER'),
    getMenuByPosition('MOBILE'),
    getPages(),
    getPosts(),
  ])

  const menus: Record<MenuPosition, typeof header> = { HEADER: header, FOOTER: footer, MOBILE: mobile }

  return <MenuManagement menus={menus} pages={pages} posts={posts} />
}
