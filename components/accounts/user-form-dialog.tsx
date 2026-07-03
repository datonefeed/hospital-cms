'use client'

import { useEffect, useState } from 'react'
import type { Role, User } from '@prisma/client'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { defaultPermissionsForRole, PERMISSION_ACTIONS, PERMISSION_MODULES, ROLE_LABELS } from '@/lib/accounts-data'
import type { PermissionAction, PermissionModule, PermissionsMap } from '@/types'
import type { UserFormData } from '@/actions/account.actions'

type SafeUser = Omit<User, 'password'>

interface UserFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: SafeUser | null
  onSave: (id: string | null, data: UserFormData & { password?: string }) => Promise<{ error?: string } | void>
}

export function UserFormDialog({ open, onOpenChange, user, onSave }: UserFormDialogProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('VIEWER')
  const [permissions, setPermissions] = useState<PermissionsMap>(defaultPermissionsForRole('VIEWER'))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setError(null)
    setPassword('')
    if (user) {
      setName(user.name)
      setEmail(user.email)
      setPhone(user.phone ?? '')
      setRole(user.role)
      setPermissions((user.permissions as PermissionsMap) ?? defaultPermissionsForRole(user.role))
    } else {
      setName('')
      setEmail('')
      setPhone('')
      setRole('VIEWER')
      setPermissions(defaultPermissionsForRole('VIEWER'))
    }
  }, [open, user])

  const handleRoleChange = (nextRole: Role) => {
    setRole(nextRole)
    setPermissions(defaultPermissionsForRole(nextRole))
  }

  const togglePermission = (moduleKey: PermissionModule, action: PermissionAction) => {
    setPermissions((prev) => {
      const current = prev[moduleKey] ?? []
      const has = current.includes(action)
      return {
        ...prev,
        [moduleKey]: has ? current.filter((a) => a !== action) : [...current, action],
      }
    })
  }

  const canSubmit =
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    (user || password.trim().length >= 6) &&
    !saving

  const handleSubmit = async () => {
    if (!canSubmit) return
    setSaving(true)
    setError(null)
    const result = await onSave(user?.id ?? null, {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      role,
      permissions,
      ...(user ? {} : { password }),
    })
    setSaving(false)
    if (result?.error) {
      setError(result.error)
    } else {
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] w-full overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{user ? 'Sửa người dùng' : 'Thêm người dùng'}</DialogTitle>
          <DialogDescription>
            {user
              ? 'Cập nhật thông tin và phân quyền cho tài khoản này.'
              : 'Tạo tài khoản mới và thiết lập phân quyền truy cập.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="user-name">Họ tên</Label>
              <Input
                id="user-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="user-email">Email</Label>
              <Input
                id="user-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ten@benhviennhihaiduong.vn"
                className="mt-1.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="user-phone">Số điện thoại</Label>
              <Input
                id="user-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09xx xxx xxx"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="user-role">Vai trò</Label>
              <Select value={role} onValueChange={(value) => handleRoleChange(value as Role)}>
                <SelectTrigger id="user-role" className="mt-1.5 w-full">
                  <SelectValue>{(value: Role) => ROLE_LABELS[value]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
                    <SelectItem key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {!user && (
            <div>
              <Label htmlFor="user-password">Mật khẩu ban đầu</Label>
              <Input
                id="user-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ít nhất 6 ký tự"
                className="mt-1.5"
              />
            </div>
          )}

          <div>
            <Label className="mb-2 block">Phân quyền chi tiết</Label>
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-foreground">Chức năng</th>
                    {PERMISSION_ACTIONS.map((action) => (
                      <th key={action.key} className="w-16 px-3 py-2 text-center font-medium text-foreground">
                        {action.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PERMISSION_MODULES.map((mod) => (
                    <tr key={mod.key} className="border-t border-border">
                      <td className="px-3 py-2 text-foreground">{mod.label}</td>
                      {PERMISSION_ACTIONS.map((action) => (
                        <td key={action.key} className="px-3 py-2 text-center">
                          <Checkbox
                            checked={permissions[mod.key]?.includes(action.key) ?? false}
                            onCheckedChange={() => togglePermission(mod.key, action.key)}
                            aria-label={`${mod.label} - ${action.label}`}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            Lưu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
