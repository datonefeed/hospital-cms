import { getSubmissions } from '@/actions/submission.actions'
import { SubmissionsManagement } from '@/components/admin/submissions-management'

export const dynamic = 'force-dynamic'

export default async function SubmissionsPage() {
  const submissions = await getSubmissions()
  return <SubmissionsManagement initial={submissions} />
}
