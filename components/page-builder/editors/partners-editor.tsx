'use client'

import { Plus, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { ImageUploadField } from './image-upload-field'
import type { PartnersConfig } from '@/types'

type Logo = PartnersConfig['logos'][number]

export function PartnersEditor({ data, onChange }: { data: PartnersConfig; onChange: (next: PartnersConfig) => void }) {
  const set = <K extends keyof PartnersConfig>(key: K, value: PartnersConfig[K]) => onChange({ ...data, [key]: value })
  const logos = Array.isArray(data.logos) ? data.logos : []

  const updateLogo = (id: string, patch: Partial<Logo>) => {
    set('logos', logos.map((logo) => (logo.id === id ? { ...logo, ...patch } : logo)))
  }
  const removeLogo = (id: string) => set('logos', logos.filter((logo) => logo.id !== id))
  const addLogo = () => set('logos', [...logos, { id: `logo-${Date.now()}`, url: '', alt: '', link: '' }])

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <Checkbox checked={data.autoScroll} onCheckedChange={(v) => set('autoScroll', !!v)} />
        <span className="text-xs text-gray-700">Tự động chạy ngang</span>
      </label>

      <div>
        <Label className="text-xs font-medium text-gray-700 mb-2 block">Danh sách logo</Label>
        <div className="space-y-3">
          {logos.map((logo) => (
            <div key={logo.id} className="border border-gray-200 rounded-md p-2 space-y-2">
              <div className="flex justify-end">
                <button type="button" onClick={() => removeLogo(logo.id)} className="text-red-500 hover:text-red-700">
                  <Trash2 size={14} />
                </button>
              </div>
              <ImageUploadField label="Logo" value={logo.url} onChange={(url) => updateLogo(logo.id, { url })} />
              <Input
                value={logo.alt}
                onChange={(e) => updateLogo(logo.id, { alt: e.target.value })}
                placeholder="Tên đơn vị (alt)"
                className="text-sm"
              />
              <Input
                value={logo.link}
                onChange={(e) => updateLogo(logo.id, { link: e.target.value })}
                placeholder="Link (tuỳ chọn)"
                className="text-sm"
              />
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" className="mt-2 w-full" onClick={addLogo}>
          <Plus size={14} className="mr-1" />
          Thêm logo
        </Button>
      </div>
    </>
  )
}
