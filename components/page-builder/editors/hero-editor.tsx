'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ImageUploadField } from './image-upload-field'
import type { HeroConfig } from '@/types'

const HEIGHT_OPTIONS: Array<{ value: HeroConfig['height']; label: string }> = [
  { value: 'sm', label: 'Thấp' },
  { value: 'md', label: 'Vừa' },
  { value: 'lg', label: 'Cao' },
  { value: 'full', label: 'Toàn màn hình' },
]

export function HeroEditor({ data, onChange }: { data: HeroConfig; onChange: (next: HeroConfig) => void }) {
  const set = <K extends keyof HeroConfig>(key: K, value: HeroConfig[K]) => onChange({ ...data, [key]: value })

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Phụ đề</Label>
        <textarea
          value={data.subtitle}
          onChange={(e) => set('subtitle', e.target.value)}
          rows={2}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
      <ImageUploadField label="Ảnh nền" value={data.backgroundImage} onChange={(url) => set('backgroundImage', url)} />
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Màu phủ (overlay)</Label>
        <div className="flex gap-2">
          <input
            type="color"
            value={data.overlayColor}
            onChange={(e) => set('overlayColor', e.target.value)}
            className="h-9 w-12 rounded border border-gray-300 cursor-pointer"
          />
          <Input value={data.overlayColor} onChange={(e) => set('overlayColor', e.target.value)} className="text-sm" />
        </div>
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Độ mờ overlay ({data.overlayOpacity}%)</Label>
        <input
          type="range"
          min={0}
          max={100}
          value={data.overlayOpacity}
          onChange={(e) => set('overlayOpacity', Number(e.target.value))}
          className="w-full"
        />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Chiều cao</Label>
        <Select value={data.height} onValueChange={(v) => set('height', v as HeroConfig['height'])}>
          <SelectTrigger className="text-sm w-full">
            <SelectValue>{() => HEIGHT_OPTIONS.find((o) => o.value === data.height)?.label}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {HEIGHT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label className="text-xs font-medium text-gray-700 mb-1 block">Nút 1 - Tên</Label>
          <Input value={data.cta1Label} onChange={(e) => set('cta1Label', e.target.value)} className="text-sm" />
        </div>
        <div>
          <Label className="text-xs font-medium text-gray-700 mb-1 block">Nút 1 - Link</Label>
          <Input value={data.cta1Link} onChange={(e) => set('cta1Link', e.target.value)} className="text-sm" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label className="text-xs font-medium text-gray-700 mb-1 block">Nút 2 - Tên</Label>
          <Input value={data.cta2Label} onChange={(e) => set('cta2Label', e.target.value)} className="text-sm" />
        </div>
        <div>
          <Label className="text-xs font-medium text-gray-700 mb-1 block">Nút 2 - Link</Label>
          <Input value={data.cta2Link} onChange={(e) => set('cta2Link', e.target.value)} className="text-sm" />
        </div>
      </div>
    </>
  )
}
