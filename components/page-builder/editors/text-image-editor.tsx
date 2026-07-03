'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SimpleRichTextEditor } from '@/components/doctors/simple-rich-text-editor'
import { ImageUploadField } from './image-upload-field'
import type { TextImageConfig } from '@/types'

export function TextImageEditor({ data, onChange }: { data: TextImageConfig; onChange: (next: TextImageConfig) => void }) {
  const set = <K extends keyof TextImageConfig>(key: K, value: TextImageConfig[K]) => onChange({ ...data, [key]: value })

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Nội dung</Label>
        <SimpleRichTextEditor content={data.content} onChange={(html) => set('content', html)} />
      </div>
      <ImageUploadField label="Ảnh" value={data.image} onChange={(url) => set('image', url)} />
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Vị trí ảnh</Label>
        <Select value={data.imagePosition} onValueChange={(v) => set('imagePosition', v as TextImageConfig['imagePosition'])}>
          <SelectTrigger className="text-sm w-full">
            <SelectValue>{() => (data.imagePosition === 'left' ? 'Bên trái' : 'Bên phải')}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="left">Bên trái</SelectItem>
            <SelectItem value="right">Bên phải</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label className="text-xs font-medium text-gray-700 mb-1 block">Nút - Tên</Label>
          <Input value={data.buttonLabel} onChange={(e) => set('buttonLabel', e.target.value)} className="text-sm" />
        </div>
        <div>
          <Label className="text-xs font-medium text-gray-700 mb-1 block">Nút - Link</Label>
          <Input value={data.buttonLink} onChange={(e) => set('buttonLink', e.target.value)} className="text-sm" />
        </div>
      </div>
    </>
  )
}
