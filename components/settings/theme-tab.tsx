'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { saveSettings } from '@/actions/setting.actions'
import { normalizeBorderRadius } from '@/lib/settings-keys'

interface ThemeTabProps {
  settings: Record<string, string>
}

export function ThemeTab({ settings }: ThemeTabProps) {
  const router = useRouter()
  const [primaryColor, setPrimaryColor] = useState(settings.primary_color)
  const [secondaryColor, setSecondaryColor] = useState(settings.secondary_color)
  const [fontFamily, setFontFamily] = useState(settings.font_family)
  const [borderRadius, setBorderRadius] = useState(normalizeBorderRadius(settings.border_radius))
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await saveSettings({
        primary_color: primaryColor,
        secondary_color: secondaryColor,
        font_family: fontFamily,
        border_radius: borderRadius,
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
      {/* Primary Color */}
      <div className="space-y-2">
        <Label className="text-base font-medium">Màu chủ đạo</Label>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="w-16 h-16 rounded cursor-pointer border-2 border-gray-300"
            />
            <span className="font-mono text-sm text-gray-600">{primaryColor}</span>
          </div>
        </div>
        <p className="text-sm text-gray-500">Màu này được dùng cho các nút chính, liên kết và các phần tử nổi bật</p>
      </div>

      {/* Secondary Color */}
      <div className="space-y-2">
        <Label className="text-base font-medium">Màu phụ</Label>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={secondaryColor}
              onChange={(e) => setSecondaryColor(e.target.value)}
              className="w-16 h-16 rounded cursor-pointer border-2 border-gray-300"
            />
            <span className="font-mono text-sm text-gray-600">{secondaryColor}</span>
          </div>
        </div>
        <p className="text-sm text-gray-500">Màu này được dùng cho các nút thứ cấp và các điểm nhấn</p>
      </div>

      {/* Font Family */}
      <div className="space-y-2">
        <Label className="text-base font-medium">Chọn font chữ</Label>
        <select
          value={fontFamily}
          onChange={(e) => setFontFamily(e.target.value)}
          className="block w-full max-w-md px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="Roboto">Roboto</option>
          <option value="Open Sans">Open Sans</option>
          <option value="Be Vietnam Pro">Be Vietnam Pro</option>
          <option value="Montserrat">Montserrat</option>
        </select>
      </div>

      {/* Border Radius */}
      <div className="space-y-3">
        <Label className="text-base font-medium">Bo góc</Label>
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <input
              type="radio"
              id="square"
              name="radius"
              value="square"
              checked={borderRadius === 'square'}
              onChange={(e) => setBorderRadius(e.target.value)}
              className="w-4 h-4"
            />
            <label htmlFor="square" className="cursor-pointer">Vuông</label>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="radio"
              id="light"
              name="radius"
              value="light"
              checked={borderRadius === 'light'}
              onChange={(e) => setBorderRadius(e.target.value)}
              className="w-4 h-4"
            />
            <label htmlFor="light" className="cursor-pointer">Nhẹ</label>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="radio"
              id="round"
              name="radius"
              value="round"
              checked={borderRadius === 'round'}
              onChange={(e) => setBorderRadius(e.target.value)}
              className="w-4 h-4"
            />
            <label htmlFor="round" className="cursor-pointer">Tròn</label>
          </div>
        </div>
      </div>

      {/* Preview */}
      <div className="space-y-3 pt-6 border-t border-gray-200">
        <Label className="text-base font-medium">Xem trước</Label>
        <div className="grid grid-cols-3 gap-4">
          {/* Card Preview */}
          <div
            className="p-4 bg-white border border-gray-200 shadow-sm"
            style={{
              borderRadius:
                borderRadius === 'square' ? '0px' : borderRadius === 'light' ? '4px' : '12px',
            }}
          >
            <div
              className="w-full h-24 mb-3"
              style={{
                backgroundColor: primaryColor,
                borderRadius:
                  borderRadius === 'square' ? '0px' : borderRadius === 'light' ? '4px' : '12px',
              }}
            />
            <div className="h-3 bg-gray-200 rounded mb-2" />
            <div className="h-3 bg-gray-100 rounded" />
          </div>

          {/* Button Preview */}
          <div className="p-4">
            <Button
              className="w-full mb-2 text-white"
              style={{
                backgroundColor: primaryColor,
                borderRadius:
                  borderRadius === 'square' ? '0px' : borderRadius === 'light' ? '4px' : '12px',
              }}
            >
              Nút chính
            </Button>
            <Button
              variant="outline"
              className="w-full"
              style={{
                borderRadius:
                  borderRadius === 'square' ? '0px' : borderRadius === 'light' ? '4px' : '12px',
              }}
            >
              Nút phụ
            </Button>
          </div>

          {/* Color Swatch */}
          <div className="p-4 space-y-2">
            <div
              className="w-full h-10 flex items-center justify-center text-white font-medium"
              style={{
                backgroundColor: primaryColor,
                borderRadius:
                  borderRadius === 'square' ? '0px' : borderRadius === 'light' ? '4px' : '12px',
              }}
            >
              Màu chủ
            </div>
            <div
              className="w-full h-10 flex items-center justify-center text-white font-medium"
              style={{
                backgroundColor: secondaryColor,
                borderRadius:
                  borderRadius === 'square' ? '0px' : borderRadius === 'light' ? '4px' : '12px',
              }}
            >
              Màu phụ
            </div>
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
