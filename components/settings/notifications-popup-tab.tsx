'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { saveSettings } from '@/actions/setting.actions'

interface NotificationBanner {
  enabled: boolean
  title: string
  text: string
  type: 'info' | 'warning' | 'error' | 'success'
  link: string
}

interface PopupModal {
  enabled: boolean
  title: string
  text: string
  buttonText: string
  link: string
  delaySeconds: string
}

const DEFAULT_BANNER: NotificationBanner = { enabled: false, title: '', text: '', type: 'info', link: '' }
const DEFAULT_POPUP: PopupModal = { enabled: false, title: '', text: '', buttonText: '', link: '', delaySeconds: '5' }

function parseJson<T>(raw: string, fallback: T): T {
  try {
    const parsed = JSON.parse(raw)
    return Object.keys(parsed).length > 0 ? { ...fallback, ...parsed } : fallback
  } catch {
    return fallback
  }
}

interface NotificationsPopupTabProps {
  settings: Record<string, string>
}

export function NotificationsPopupTab({ settings }: NotificationsPopupTabProps) {
  const router = useRouter()
  const initialBanner = parseJson(settings.notification_banner, DEFAULT_BANNER)
  const initialPopup = parseJson(settings.popup_modal, DEFAULT_POPUP)

  const [enableNotification, setEnableNotification] = useState(initialBanner.enabled)
  const [notificationTitle, setNotificationTitle] = useState(initialBanner.title)
  const [notificationText, setNotificationText] = useState(initialBanner.text)
  const [notificationType, setNotificationType] = useState(initialBanner.type)
  const [notificationLink, setNotificationLink] = useState(initialBanner.link)

  const [enablePopup, setEnablePopup] = useState(initialPopup.enabled)
  const [popupTitle, setPopupTitle] = useState(initialPopup.title)
  const [popupText, setPopupText] = useState(initialPopup.text)
  const [popupButtonText, setPopupButtonText] = useState(initialPopup.buttonText)
  const [popupLink, setPopupLink] = useState(initialPopup.link)
  const [popupDelay, setPopupDelay] = useState(initialPopup.delaySeconds)

  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    const banner: NotificationBanner = {
      enabled: enableNotification,
      title: notificationTitle,
      text: notificationText,
      type: notificationType,
      link: notificationLink,
    }
    const popup: PopupModal = {
      enabled: enablePopup,
      title: popupTitle,
      text: popupText,
      buttonText: popupButtonText,
      link: popupLink,
      delaySeconds: popupDelay,
    }
    try {
      await saveSettings({
        notification_banner: JSON.stringify(banner),
        popup_modal: JSON.stringify(popup),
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
      {/* Notification Banner */}
      <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="enable-notif"
            checked={enableNotification}
            onChange={(e) => setEnableNotification(e.target.checked)}
            className="w-4 h-4 rounded cursor-pointer"
          />
          <Label htmlFor="enable-notif" className="text-base font-medium cursor-pointer">
            Bật thanh thông báo ở đầu trang
          </Label>
        </div>

        {enableNotification && (
          <div className="space-y-3 pt-4 border-t border-gray-200">
            <div className="space-y-1">
              <Label className="text-sm font-medium">Tiêu đề thông báo</Label>
              <Input
                value={notificationTitle}
                onChange={(e) => setNotificationTitle(e.target.value)}
                placeholder="Nhập tiêu đề"
                className="max-w-md"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">Nội dung thông báo</Label>
              <Input
                value={notificationText}
                onChange={(e) => setNotificationText(e.target.value)}
                placeholder="Nhập nội dung"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">Loại thông báo</Label>
              <select
                value={notificationType}
                onChange={(e) => setNotificationType(e.target.value as NotificationBanner['type'])}
                className="block w-full max-w-md px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="info">Thông tin (Xanh)</option>
                <option value="warning">Cảnh báo (Vàng)</option>
                <option value="error">Lỗi (Đỏ)</option>
                <option value="success">Thành công (Xanh lá)</option>
              </select>
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">Link (tuỳ chọn)</Label>
              <Input
                value={notificationLink}
                onChange={(e) => setNotificationLink(e.target.value)}
                placeholder="https://..."
                className="max-w-md"
              />
            </div>

            {/* Preview */}
            <div className="pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600 mb-2">Xem trước:</p>
              <div className={`p-3 rounded text-white ${
                notificationType === 'info' ? 'bg-blue-500' :
                notificationType === 'warning' ? 'bg-yellow-500' :
                notificationType === 'error' ? 'bg-red-500' :
                'bg-green-500'
              }`}>
                <p className="font-medium">{notificationTitle}</p>
                <p className="text-sm">{notificationText}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Popup Modal */}
      <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="enable-popup"
            checked={enablePopup}
            onChange={(e) => setEnablePopup(e.target.checked)}
            className="w-4 h-4 rounded cursor-pointer"
          />
          <Label htmlFor="enable-popup" className="text-base font-medium cursor-pointer">
            Bật popup modal
          </Label>
        </div>

        {enablePopup && (
          <div className="space-y-3 pt-4 border-t border-gray-200">
            <div className="space-y-1">
              <Label className="text-sm font-medium">Tiêu đề popup</Label>
              <Input
                value={popupTitle}
                onChange={(e) => setPopupTitle(e.target.value)}
                placeholder="Nhập tiêu đề"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">Nội dung popup</Label>
              <Input
                value={popupText}
                onChange={(e) => setPopupText(e.target.value)}
                placeholder="Nhập nội dung"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">Text nút hành động</Label>
              <Input
                value={popupButtonText}
                onChange={(e) => setPopupButtonText(e.target.value)}
                placeholder="Nhập text nút"
                className="max-w-md"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">Link liên kết</Label>
              <Input
                value={popupLink}
                onChange={(e) => setPopupLink(e.target.value)}
                placeholder="/path"
                className="max-w-md"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">Hiển thị sau (giây)</Label>
              <Input
                type="number"
                value={popupDelay}
                onChange={(e) => setPopupDelay(e.target.value)}
                placeholder="5"
                className="max-w-xs"
              />
            </div>

            {/* Preview */}
            <div className="pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600 mb-2">Xem trước:</p>
              <div className="border border-gray-300 rounded-lg p-6 bg-white shadow-lg max-w-sm">
                <h3 className="text-lg font-bold mb-2">{popupTitle}</h3>
                <p className="text-gray-600 mb-4">{popupText}</p>
                <Button className="w-full bg-primary hover:bg-primary/90 text-white">
                  {popupButtonText}
                </Button>
              </div>
            </div>
          </div>
        )}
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
