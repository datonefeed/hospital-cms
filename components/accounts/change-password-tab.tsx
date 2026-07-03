'use client'

import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getPasswordStrength } from '@/lib/password-strength'
import { changePassword } from '@/actions/account.actions'

interface ChangePasswordTabProps {
  userId: string
}

export function ChangePasswordTab({ userId }: ChangePasswordTabProps) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const strength = useMemo(() => getPasswordStrength(newPassword), [newPassword])
  const confirmMismatch = confirmPassword.length > 0 && confirmPassword !== newPassword
  const canSubmit = currentPassword.length > 0 && newPassword.length > 0 && confirmPassword === newPassword && !saving

  const handleSubmit = async () => {
    if (!canSubmit) return
    setSaving(true)
    setMessage(null)
    try {
      const result = await changePassword(userId, currentPassword, newPassword)
      if (result.error) {
        setMessage({ type: 'error', text: result.error })
      } else {
        setMessage({ type: 'success', text: 'Đổi mật khẩu thành công.' })
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
      }
    } catch {
      setMessage({ type: 'error', text: 'Có lỗi xảy ra, vui lòng thử lại.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-md space-y-5 rounded-lg border border-border bg-card p-6">
      <div>
        <Label htmlFor="current-password">Mật khẩu hiện tại</Label>
        <Input
          id="current-password"
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="mt-1.5"
        />
      </div>

      <div>
        <Label htmlFor="new-password">Mật khẩu mới</Label>
        <Input
          id="new-password"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="mt-1.5"
        />
        {newPassword.length > 0 && (
          <div className="mt-2 space-y-1">
            <div className="flex gap-1">
              {[1, 2, 3].map((segment) => (
                <div
                  key={segment}
                  className={`h-1.5 flex-1 rounded-full ${segment <= strength.level ? strength.barColor : 'bg-muted'}`}
                />
              ))}
            </div>
            <p className={`text-xs font-medium ${strength.textColor}`}>Độ mạnh: {strength.label}</p>
          </div>
        )}
      </div>

      <div>
        <Label htmlFor="confirm-password">Xác nhận mật khẩu mới</Label>
        <Input
          id="confirm-password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="mt-1.5"
        />
        {confirmMismatch && <p className="mt-1 text-xs text-red-600">Mật khẩu xác nhận không khớp.</p>}
      </div>

      <div className="flex items-center gap-3 border-t border-border pt-4">
        <Button onClick={handleSubmit} disabled={!canSubmit}>
          Đổi mật khẩu
        </Button>
        {message && (
          <span className={`text-sm ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
            {message.text}
          </span>
        )}
      </div>
    </div>
  )
}
