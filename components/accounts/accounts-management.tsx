'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import { Lock, Plus, ShieldCheck, Trash2, Unlock } from 'lucide-react'
import type { User } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { UserFormDialog } from '@/components/accounts/user-form-dialog'
import { ConfirmDeleteDialog } from '@/components/shared/confirm-delete-dialog'
import { ROLE_BADGE_CLASSES, ROLE_LABELS, STATUS_BADGE_CLASSES, STATUS_LABELS } from '@/lib/accounts-data'
import { createUser, deleteUser, toggleUserStatus, updateUser, type UserFormData } from '@/actions/account.actions'

type SafeUser = Omit<User, 'password'>

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

interface AccountsManagementProps {
  users: SafeUser[]
}

export function AccountsManagement({ users }: AccountsManagementProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const currentUserId = session?.user?.id

  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<SafeUser | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<SafeUser | null>(null)

  const openCreateDialog = () => {
    setEditingUser(null)
    setFormOpen(true)
  }

  const openEditDialog = (user: SafeUser) => {
    setEditingUser(user)
    setFormOpen(true)
  }

  const handleSaveUser = async (id: string | null, data: UserFormData & { password?: string }) => {
    try {
      if (id) {
        await updateUser(id, data)
        toast.success('Đã cập nhật tài khoản')
      } else {
        if (!data.password) return { error: 'Thiếu mật khẩu ban đầu' }
        const result = await createUser({ ...data, password: data.password })
        if ('error' in result) return result
        toast.success('Đã thêm tài khoản mới')
      }
      router.refresh()
    } catch {
      return { error: 'Có lỗi xảy ra, vui lòng thử lại.' }
    }
  }

  const toggleLock = async (id: string) => {
    try {
      await toggleUserStatus(id)
      router.refresh()
    } catch {
      toast.error('Không thể cập nhật trạng thái tài khoản. Vui lòng thử lại.')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteUser(deleteTarget.id)
      toast.success(`Đã xóa tài khoản "${deleteTarget.name}"`)
      setDeleteTarget(null)
      router.refresh()
    } catch {
      toast.error('Không thể xóa tài khoản. Vui lòng thử lại.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Quản lý Tài khoản</h1>
        <Button onClick={openCreateDialog}>
          <Plus size={18} className="mr-1.5" />
          Thêm người dùng
        </Button>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">Avatar</TableHead>
              <TableHead>Họ tên / Email</TableHead>
              <TableHead>Vai trò</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Đăng nhập gần nhất</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => {
              const isSelf = user.id === currentUserId
              return (
                <TableRow key={user.id}>
                  <TableCell>
                    <Avatar>
                      <AvatarImage src={user.avatar ?? undefined} alt={user.name} />
                      <AvatarFallback>{initials(user.name)}</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-foreground">
                      {user.name} {isSelf && <span className="text-xs text-muted-foreground">(Bạn)</span>}
                    </p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </TableCell>
                  <TableCell>
                    <Badge className={ROLE_BADGE_CLASSES[user.role]}>{ROLE_LABELS[user.role]}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={STATUS_BADGE_CLASSES[user.status]}>{STATUS_LABELS[user.status]}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {user.lastLogin ? new Date(user.lastLogin).toLocaleString('vi-VN') : 'Chưa đăng nhập'}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 w-8 p-0"
                        title="Sửa quyền"
                        onClick={() => openEditDialog(user)}
                      >
                        <ShieldCheck size={16} />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 w-8 p-0"
                        title={isSelf ? 'Không thể tự khóa tài khoản của mình' : user.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                        disabled={isSelf}
                        onClick={() => toggleLock(user.id)}
                      >
                        {user.status === 'ACTIVE' ? <Lock size={16} /> : <Unlock size={16} />}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="h-8 w-8 p-0"
                        title={isSelf ? 'Không thể tự xóa tài khoản của mình' : 'Xóa'}
                        disabled={isSelf}
                        onClick={() => setDeleteTarget(user)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <UserFormDialog open={formOpen} onOpenChange={setFormOpen} user={editingUser} onSave={handleSaveUser} />
      <ConfirmDeleteDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        message={`Bạn có chắc muốn xóa tài khoản "${deleteTarget?.name}"?`}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
