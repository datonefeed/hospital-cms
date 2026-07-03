'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { saveSettings } from '@/actions/setting.actions'

interface FooterTabProps {
  settings: Record<string, string>
}

export function FooterTab({ settings }: FooterTabProps) {
  const router = useRouter()
  const [footerText, setFooterText] = useState(settings.footer_text)
  const [showSocialLinks, setShowSocialLinks] = useState(settings.footer_show_social === 'true')
  const [quickLinks, setQuickLinks] = useState(settings.footer_show_quicklinks === 'true')
  const [contactInfo, setContactInfo] = useState(settings.footer_show_contact === 'true')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await saveSettings({
        footer_text: footerText,
        footer_show_social: String(showSocialLinks),
        footer_show_quicklinks: String(quickLinks),
        footer_show_contact: String(contactInfo),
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
    <div className="space-y-8">
      {/* Footer Text */}
      <div className="space-y-2">
        <Label htmlFor="footer-text" className="text-base font-medium">Văn bản footer</Label>
        <textarea
          id="footer-text"
          value={footerText}
          onChange={(e) => setFooterText(e.target.value)}
          placeholder="Nhập văn bản footer"
          rows={3}
          className="block w-full max-w-2xl px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Show/Hide Sections */}
      <div className="space-y-4 pt-6 border-t border-gray-200">
        <Label className="text-base font-medium">Hiển thị các phần trong footer</Label>

        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="social-links"
              checked={showSocialLinks}
              onChange={(e) => setShowSocialLinks(e.target.checked)}
              className="w-4 h-4 rounded cursor-pointer"
            />
            <label htmlFor="social-links" className="cursor-pointer">
              <span className="font-medium">Các liên kết mạng xã hội</span>
              <p className="text-sm text-gray-500">Facebook, YouTube, Zalo, v.v.</p>
            </label>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="quick-links"
              checked={quickLinks}
              onChange={(e) => setQuickLinks(e.target.checked)}
              className="w-4 h-4 rounded cursor-pointer"
            />
            <label htmlFor="quick-links" className="cursor-pointer">
              <span className="font-medium">Liên kết nhanh</span>
              <p className="text-sm text-gray-500">Về chúng tôi, Dịch vụ, Tin tức, Liên hệ</p>
            </label>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="contact-info"
              checked={contactInfo}
              onChange={(e) => setContactInfo(e.target.checked)}
              className="w-4 h-4 rounded cursor-pointer"
            />
            <label htmlFor="contact-info" className="cursor-pointer">
              <span className="font-medium">Thông tin liên hệ</span>
              <p className="text-sm text-gray-500">Địa chỉ, số điện thoại, email</p>
            </label>
          </div>
        </div>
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
