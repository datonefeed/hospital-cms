import { PagesList } from '@/components/admin/pages-list'
import { getPages } from '@/actions/page.actions'

export const dynamic = 'force-dynamic'

export default async function PagesManagement() {
  const pages = await getPages()

  return <PagesList pages={pages} />
}
