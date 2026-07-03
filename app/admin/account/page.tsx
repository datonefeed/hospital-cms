import { getUsers } from '@/actions/account.actions'
import { AccountsManagement } from '@/components/accounts/accounts-management'

export const dynamic = 'force-dynamic'

export default async function AccountManagementPage() {
  const users = await getUsers()
  return <AccountsManagement users={users} />
}
