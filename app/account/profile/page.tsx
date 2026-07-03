import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { getActivityLogs, getUserById } from '@/actions/account.actions'
import { AdminShell } from '@/components/admin/admin-shell'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ActivityLogTab } from '@/components/accounts/activity-log-tab'
import { ChangePasswordTab } from '@/components/accounts/change-password-tab'
import { PersonalInfoTab } from '@/components/accounts/personal-info-tab'

export const dynamic = 'force-dynamic'

export default async function ProfilePage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const [user, activityLogs] = await Promise.all([
    getUserById(session.user.id),
    getActivityLogs(session.user.id),
  ])
  if (!user) redirect('/login')

  return (
    <AdminShell title="Hồ sơ cá nhân">
      <h1 className="mb-6 text-2xl font-bold text-foreground">Hồ sơ cá nhân</h1>

      <Tabs defaultValue="info" orientation="vertical" className="flex-col md:flex-row">
        <TabsList variant="line" className="w-full md:w-56 shrink-0 items-stretch">
          <TabsTrigger value="info" className="justify-start">
            Thông tin cá nhân
          </TabsTrigger>
          <TabsTrigger value="password" className="justify-start">
            Đổi mật khẩu
          </TabsTrigger>
          <TabsTrigger value="activity" className="justify-start">
            Nhật ký hoạt động
          </TabsTrigger>
        </TabsList>

        <div className="max-w-2xl flex-1">
          <TabsContent value="info">
            <PersonalInfoTab user={user} />
          </TabsContent>
          <TabsContent value="password">
            <ChangePasswordTab userId={user.id} />
          </TabsContent>
          <TabsContent value="activity">
            <ActivityLogTab logs={activityLogs} />
          </TabsContent>
        </div>
      </Tabs>
    </AdminShell>
  )
}
