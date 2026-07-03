'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { saveSettings } from '@/actions/setting.actions'
import { parseSocialLinks, type SocialLink } from '@/lib/settings-keys'

interface SocialMediaTabProps {
  settings: Record<string, string>
}

export function SocialMediaTab({ settings }: SocialMediaTabProps) {
  const router = useRouter()
  const [socials, setSocials] = useState<SocialLink[]>(() => parseSocialLinks(settings.social_links))
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const updateSocial = (id: string, field: 'url' | 'visible', value: string | boolean) => {
    setSocials(socials.map((social) => (social.id === id ? { ...social, [field]: value } : social)))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await saveSettings({
        social_links: JSON.stringify(socials.map(({ id, url, visible }) => ({ id, url, visible }))),
      })
      router.refresh()
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {
      toast.error('Không thể lưu cài đặt. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        {socials.map((social) => (
          <div key={social.id} className="p-4 bg-gray-50 rounded-lg space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-300 rounded flex items-center justify-center text-white font-bold">
                  {social.icon}
                </div>
                <Label className="text-base font-medium">{social.name}</Label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id={`social-visible-${social.id}`}
                  checked={social.visible}
                  onChange={(e) => updateSocial(social.id, 'visible', e.target.checked)}
                  className="w-4 h-4 rounded cursor-pointer"
                />
                <Label htmlFor={`social-visible-${social.id}`} className="text-sm cursor-pointer">
                  Hiển thị
                </Label>
              </div>
            </div>

            <div>
              <Label className="text-sm text-gray-600 mb-1 block">URL liên kết</Label>
              <Input
                value={social.url}
                onChange={(e) => updateSocial(social.id, 'url', e.target.value)}
                placeholder={`Nhập URL ${social.name}`}
                className="w-full"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Save Button */}
      <div className="pt-4 border-t border-gray-200 flex items-center gap-3">
        <Button className="bg-primary hover:bg-primary/90 text-white" onClick={handleSave} disabled={saving}>
          Lưu cài đặt
        </Button>
        {saved && <span className="text-sm text-green-600">Đã lưu thay đổi.</span>}
      </div>
    </div>
  )
}
