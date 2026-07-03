'use client'

import { Plus, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ImageUploadField } from './image-upload-field'
import type { GalleryConfig } from '@/types'

type ImageItem = GalleryConfig['images'][number]

export function GalleryEditor({ data, onChange }: { data: GalleryConfig; onChange: (next: GalleryConfig) => void }) {
  const set = <K extends keyof GalleryConfig>(key: K, value: GalleryConfig[K]) => onChange({ ...data, [key]: value })
  const images = Array.isArray(data.images) ? data.images : []

  const updateImage = (id: string, patch: Partial<ImageItem>) => {
    set('images', images.map((img) => (img.id === id ? { ...img, ...patch } : img)))
  }
  const removeImage = (id: string) => set('images', images.filter((img) => img.id !== id))
  const addImage = () => set('images', [...images, { id: `img-${Date.now()}`, url: '', alt: '' }])

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Số cột</Label>
        <Select value={String(data.columns)} onValueChange={(v) => set('columns', Number(v) as GalleryConfig['columns'])}>
          <SelectTrigger className="text-sm w-full">
            <SelectValue>{() => `${data.columns} cột`}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3">3 cột</SelectItem>
            <SelectItem value="4">4 cột</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs font-medium text-gray-700 mb-2 block">Danh sách ảnh</Label>
        <div className="space-y-3">
          {images.map((img) => (
            <div key={img.id} className="border border-gray-200 rounded-md p-2 space-y-2">
              <div className="flex justify-end">
                <button type="button" onClick={() => removeImage(img.id)} className="text-red-500 hover:text-red-700">
                  <Trash2 size={14} />
                </button>
              </div>
              <ImageUploadField label="Ảnh" value={img.url} onChange={(url) => updateImage(img.id, { url })} />
              <Input
                value={img.alt}
                onChange={(e) => updateImage(img.id, { alt: e.target.value })}
                placeholder="Mô tả ảnh (alt)"
                className="text-sm"
              />
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" className="mt-2 w-full" onClick={addImage}>
          <Plus size={14} className="mr-1" />
          Thêm ảnh
        </Button>
      </div>
    </>
  )
}
