'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import { Camera } from 'lucide-react'
import type { User } from '@prisma/client'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MediaLibraryModal } from '@/components/shared/media-library-modal'
import { updateProfile } from '@/actions/account.actions'
import { ROLE_LABELS } from '@/lib/accounts-data'

type SafeUser = Omit<User, 'password'>

interface PersonalInfoTabProps {
  user: SafeUser
}

export function PersonalInfoTab({ user }: PersonalInfoTabProps) {
  const router = useRouter()
  const { update: updateSession } = useSession()
  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone ?? '')
  const [avatar, setAvatar] = useState(user.avatar ?? undefined)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateProfile(user.id, { name: name.trim(), phone: phone.trim() || undefined, avatar })
      await updateSession({ name: name.trim(), image: avatar })
      router.refresh()
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {
      toast.error('Không thể lưu thông tin cá nhân. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 rounded-lg border border-border bg-card p-6">
      <div className="flex items-center gap-4">
        <Avatar size="lg" className="size-16">
          <AvatarImage src={avatar} alt={name} />
          <AvatarFallback className="text-lg">
            {name
              .split(' ')
              .filter(Boolean)
              .slice(-2)
              .map((p) => p[0])
              .join('')
              .toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <button
            type="button"
            onClick={() => setAvatarPickerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-input px-3 py-1.5 text-sm font-medium hover:bg-muted"
          >
            <Camera size={16} />
            Đổi ảnh
          </button>
          <MediaLibraryModal open={avatarPickerOpen} onOpenChange={setAvatarPickerOpen} onSelect={setAvatar} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="profile-name">Họ tên</Label>
          <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="profile-email">Email</Label>
          <Input id="profile-email" value={user.email} readOnly disabled className="mt-1.5" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="profile-phone">Số điện thoại</Label>
          <Input id="profile-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="profile-role">Chức vụ</Label>
          <Input id="profile-role" value={ROLE_LABELS[user.role]} readOnly disabled className="mt-1.5" />
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-border pt-4">
        <Button onClick={handleSave} disabled={saving || name.trim().length === 0}>
          Lưu thay đổi
        </Button>
        {saved && <span className="text-sm text-green-600">Đã lưu thay đổi.</span>}
      </div>
    </div>
  )
}
