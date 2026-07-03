'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { saveSettings } from '@/actions/setting.actions'

interface SEOAnalyticsTabProps {
  settings: Record<string, string>
}

export function SEOAnalyticsTab({ settings }: SEOAnalyticsTabProps) {
  const router = useRouter()
  const [metaTitle, setMetaTitle] = useState(settings.seo_meta_title)
  const [metaDescription, setMetaDescription] = useState(settings.seo_meta_description)
  const [googleAnalytics, setGoogleAnalytics] = useState(settings.seo_ga_id)
  const [googleSearchConsole, setGoogleSearchConsole] = useState(settings.seo_gsc_token)
  const [sitemap, setSitemap] = useState(settings.seo_sitemap_url)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await saveSettings({
        seo_meta_title: metaTitle,
        seo_meta_description: metaDescription,
        seo_ga_id: googleAnalytics,
        seo_gsc_token: googleSearchConsole,
        seo_sitemap_url: sitemap,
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
      {/* Meta Title */}
      <div className="space-y-2">
        <Label htmlFor="meta-title" className="text-base font-medium">Meta Title</Label>
        <Input
          id="meta-title"
          value={metaTitle}
          onChange={(e) => setMetaTitle(e.target.value)}
          placeholder="Nhập tiêu đề meta"
          className="max-w-2xl"
        />
        <p className="text-sm text-gray-500">Độ dài tối ưu: 50-60 ký tự ({metaTitle.length}/60)</p>
      </div>

      {/* Meta Description */}
      <div className="space-y-2">
        <Label htmlFor="meta-desc" className="text-base font-medium">Meta Description</Label>
        <textarea
          id="meta-desc"
          value={metaDescription}
          onChange={(e) => setMetaDescription(e.target.value)}
          placeholder="Nhập mô tả meta"
          rows={3}
          className="block w-full max-w-2xl px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <p className="text-sm text-gray-500">Độ dài tối ưu: 150-160 ký tự ({metaDescription.length}/160)</p>
      </div>

      {/* Google Analytics */}
      <div className="space-y-2">
        <Label htmlFor="ga-id" className="text-base font-medium">Google Analytics ID</Label>
        <Input
          id="ga-id"
          value={googleAnalytics}
          onChange={(e) => setGoogleAnalytics(e.target.value)}
          placeholder="UA-XXXXXXXXX-X"
          className="max-w-md"
        />
        <p className="text-sm text-gray-500">Ví dụ: UA-123456789-1</p>
      </div>

      {/* Google Search Console */}
      <div className="space-y-2">
        <Label htmlFor="gsc" className="text-base font-medium">Google Search Console Token</Label>
        <Input
          id="gsc"
          value={googleSearchConsole}
          onChange={(e) => setGoogleSearchConsole(e.target.value)}
          placeholder="Nhập verification token"
          className="max-w-2xl"
        />
      </div>

      {/* Sitemap */}
      <div className="space-y-2">
        <Label htmlFor="sitemap" className="text-base font-medium">Sitemap URL</Label>
        <Input
          id="sitemap"
          value={sitemap}
          onChange={(e) => setSitemap(e.target.value)}
          placeholder="/sitemap.xml"
          className="max-w-md"
        />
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
