'use client'

import { Plus, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ImageUploadField } from './image-upload-field'
import type { HeroSliderConfig } from '@/types'

type Slide = HeroSliderConfig['slides'][number]

const HEIGHT_OPTIONS: Array<{ value: HeroSliderConfig['height']; label: string }> = [
  { value: 'sm', label: 'Thấp' },
  { value: 'md', label: 'Vừa' },
  { value: 'lg', label: 'Cao' },
  { value: 'full', label: 'Toàn màn hình' },
]

export function HeroSliderEditor({ data, onChange }: { data: HeroSliderConfig; onChange: (next: HeroSliderConfig) => void }) {
  const set = <K extends keyof HeroSliderConfig>(key: K, value: HeroSliderConfig[K]) => onChange({ ...data, [key]: value })
  const slides = Array.isArray(data.slides) ? data.slides : []

  const updateSlide = (id: string, patch: Partial<Slide>) =>
    set('slides', slides.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  const removeSlide = (id: string) => set('slides', slides.filter((s) => s.id !== id))
  const addSlide = () =>
    set('slides', [
      ...slides,
      { id: `slide-${Date.now()}`, title: 'Slide mới', subtitle: '', image: '', ctaLabel: '', ctaLink: '' },
    ])

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Chiều cao</Label>
        <Select value={data.height} onValueChange={(v) => set('height', v as HeroSliderConfig['height'])}>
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

      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Kiểu hiển thị ảnh</Label>
        <Select value={data.fit ?? 'cover'} onValueChange={(v) => set('fit', v as HeroSliderConfig['fit'])}>
          <SelectTrigger className="text-sm w-full">
            <SelectValue>{() => (data.fit === 'contain' ? 'Hiện đủ ảnh (banner)' : 'Cắt lấp đầy khung')}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cover">Cắt lấp đầy khung</SelectItem>
            <SelectItem value="contain">Hiện đủ ảnh (banner)</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-gray-500 mt-1">Chọn &quot;Hiện đủ ảnh&quot; cho banner có sẵn logo/chữ (không bị cắt, không phủ tối).</p>
      </div>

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

      <label className="flex items-center gap-2 cursor-pointer">
        <Checkbox checked={data.autoplay} onCheckedChange={(v) => set('autoplay', !!v)} />
        <span className="text-xs text-gray-700">Tự động chuyển slide</span>
      </label>
      {data.autoplay && (
        <div>
          <Label className="text-xs font-medium text-gray-700 mb-1 block">Thời gian mỗi slide (giây)</Label>
          <Input
            type="number"
            min={2}
            max={30}
            value={data.interval}
            onChange={(e) => set('interval', Number(e.target.value))}
            className="text-sm"
          />
        </div>
      )}

      <div>
        <Label className="text-xs font-medium text-gray-700 mb-2 block">Danh sách slide ({slides.length})</Label>
        <div className="space-y-4">
          {slides.map((slide, i) => (
            <div key={slide.id} className="border border-gray-200 rounded-md p-2 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500">Slide {i + 1}</span>
                <button type="button" onClick={() => removeSlide(slide.id)} className="text-red-500 hover:text-red-700">
                  <Trash2 size={14} />
                </button>
              </div>
              <ImageUploadField label="Ảnh nền" value={slide.image} onChange={(url) => updateSlide(slide.id, { image: url })} />
              <Input
                value={slide.title}
                onChange={(e) => updateSlide(slide.id, { title: e.target.value })}
                placeholder="Tiêu đề"
                className="text-sm"
              />
              <textarea
                value={slide.subtitle}
                onChange={(e) => updateSlide(slide.id, { subtitle: e.target.value })}
                placeholder="Phụ đề"
                rows={2}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={slide.ctaLabel}
                  onChange={(e) => updateSlide(slide.id, { ctaLabel: e.target.value })}
                  placeholder="Nút - Tên"
                  className="text-sm"
                />
                <Input
                  value={slide.ctaLink}
                  onChange={(e) => updateSlide(slide.id, { ctaLink: e.target.value })}
                  placeholder="Nút - Link"
                  className="text-sm"
                />
              </div>
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" className="mt-2 w-full" onClick={addSlide}>
          <Plus size={14} className="mr-1" />
          Thêm slide
        </Button>
      </div>
    </>
  )
}
