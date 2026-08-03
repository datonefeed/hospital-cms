'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MediaLibraryModal } from '@/components/shared/media-library-modal'
import { saveSettings } from '@/actions/setting.actions'

interface GeneralInfoTabProps {
  settings: Record<string, string>
}

export function GeneralInfoTab({ settings }: GeneralInfoTabProps) {
  const router = useRouter()
  const [hospitalName, setHospitalName] = useState(settings.site_name)
  const [slogan, setSlogan] = useState(settings.site_slogan)
  const [description, setDescription] = useState(settings.site_description)
  const [address, setAddress] = useState(settings.contact_address)
  const [phone, setPhone] = useState(settings.contact_phone)
  const [email, setEmail] = useState(settings.contact_email)
  const [googleMaps, setGoogleMaps] = useState(settings.google_maps_embed)
  const [logo, setLogo] = useState(settings.site_logo)
  const [logoSize, setLogoSize] = useState(settings.logo_size || '64')
  const [favicon, setFavicon] = useState(settings.site_favicon)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [logoPickerOpen, setLogoPickerOpen] = useState(false)
  const [faviconPickerOpen, setFaviconPickerOpen] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await saveSettings({
        site_name: hospitalName,
        site_slogan: slogan,
        site_description: description,
        site_logo: logo,
        logo_size: logoSize,
        site_favicon: favicon,
        contact_address: address,
        contact_phone: phone,
        contact_email: email,
        google_maps_embed: googleMaps,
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
      {/* Hospital Name */}
      <div className="space-y-2">
        <Label htmlFor="hospital-name" className="text-base font-medium">Tên bệnh viện</Label>
        <Input
          id="hospital-name"
          value={hospitalName}
          onChange={(e) => setHospitalName(e.target.value)}
          placeholder="Nhập tên bệnh viện"
          className="max-w-2xl"
        />
      </div>

      {/* Slogan */}
      <div className="space-y-2">
        <Label htmlFor="slogan" className="text-base font-medium">Slogan</Label>
        <Input
          id="slogan"
          value={slogan}
          onChange={(e) => setSlogan(e.target.value)}
          placeholder="Nhập slogan"
          className="max-w-2xl"
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description" className="text-base font-medium">Mô tả ngắn</Label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Nhập mô tả"
          rows={4}
          className="block w-full max-w-2xl px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Logo Upload */}
      <div className="space-y-2">
        <Label className="text-base font-medium">Logo</Label>
        <div className="flex items-center gap-4">
          <div className="w-32 h-32 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
            {logo ? (
              <img src={logo} alt="Logo" className="w-full h-full object-contain" />
            ) : (
              <div className="text-center">
                <div className="text-3xl mb-2">🏥</div>
                <p className="text-xs text-gray-500">Logo preview</p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setLogoPickerOpen(true)}
            className="inline-flex items-center gap-2 rounded-md border border-input px-3 py-2 text-sm font-medium hover:bg-muted"
          >
            <Upload size={18} />
            Đổi Logo
          </button>
          <MediaLibraryModal open={logoPickerOpen} onOpenChange={setLogoPickerOpen} onSelect={setLogo} />
        </div>

        {/* Cỡ logo */}
        <div className="mt-4 max-w-md">
          <Label className="text-sm font-medium">
            Cỡ logo trên đầu trang: <span className="text-primary font-semibold">{parseInt(logoSize) || 64}px</span>
          </Label>
          <div className="flex items-center gap-4 mt-2">
            <input
              type="range"
              min={40}
              max={200}
              value={parseInt(logoSize) || 64}
              onChange={(e) => setLogoSize(e.target.value)}
              className="flex-1 accent-primary cursor-pointer"
            />
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logo}
                alt="preview"
                style={{ width: Math.min(96, parseInt(logoSize) || 64), height: Math.min(96, parseInt(logoSize) || 64) }}
                className="rounded-full object-contain border border-gray-200 shrink-0"
              />
            )}
          </div>
          <p className="text-xs text-gray-500 mt-1">Kéo để chỉnh (40–200px), rồi bấm &quot;Lưu cài đặt&quot; bên dưới.</p>
        </div>
      </div>

      {/* Favicon Upload */}
      <div className="space-y-2">
        <Label className="text-base font-medium">Favicon</Label>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
            {favicon ? (
              <img src={favicon} alt="Favicon" className="w-full h-full object-contain" />
            ) : (
              <div className="text-2xl">🔗</div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setFaviconPickerOpen(true)}
            className="inline-flex items-center gap-2 rounded-md border border-input px-3 py-2 text-sm font-medium hover:bg-muted"
          >
            <Upload size={18} />
            Đổi Favicon
          </button>
          <MediaLibraryModal open={faviconPickerOpen} onOpenChange={setFaviconPickerOpen} onSelect={setFavicon} />
        </div>
      </div>

      {/* Address */}
      <div className="space-y-2">
        <Label htmlFor="address" className="text-base font-medium">Địa chỉ</Label>
        <textarea
          id="address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Nhập địa chỉ"
          rows={3}
          className="block w-full max-w-2xl px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Phone */}
      <div className="space-y-2">
        <Label htmlFor="phone" className="text-base font-medium">Số điện thoại hotline</Label>
        <Input
          id="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Nhập số điện thoại"
          className="max-w-md"
        />
      </div>

      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor="email" className="text-base font-medium">Email liên hệ</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Nhập email"
          className="max-w-md"
        />
      </div>

      {/* Google Maps */}
      <div className="space-y-2">
        <Label htmlFor="maps" className="text-base font-medium">Link Google Maps embed</Label>
        <Input
          id="maps"
          value={googleMaps}
          onChange={(e) => setGoogleMaps(e.target.value)}
          placeholder="https://maps.google.com/..."
          className="max-w-2xl"
        />
      </div>

      {/* Save Button */}
      <div className="pt-4 border-t border-gray-200 flex items-center gap-3">
        <Button
          className="bg-primary hover:bg-primary/90 text-white"
          onClick={handleSave}
          disabled={saving}
        >
          Lưu cài đặt
        </Button>
        {saved && <span className="text-sm text-green-600">Đã lưu thay đổi.</span>}
      </div>
    </div>
  )
}
