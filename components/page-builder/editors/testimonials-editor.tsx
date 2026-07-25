'use client'

import { Plus, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ImageUploadField } from './image-upload-field'
import type { TestimonialsConfig } from '@/types'

type Item = TestimonialsConfig['items'][number]

export function TestimonialsEditor({ data, onChange }: { data: TestimonialsConfig; onChange: (next: TestimonialsConfig) => void }) {
  const set = <K extends keyof TestimonialsConfig>(key: K, value: TestimonialsConfig[K]) => onChange({ ...data, [key]: value })
  const items = Array.isArray(data.items) ? data.items : []

  const updateItem = (id: string, patch: Partial<Item>) => set('items', items.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  const removeItem = (id: string) => set('items', items.filter((it) => it.id !== id))
  const addItem = () => set('items', [...items, { id: `item-${Date.now()}`, quote: '', author: 'Khách hàng', role: '', avatar: '' }])

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Số cột</Label>
        <Select value={String(data.columns)} onValueChange={(v) => set('columns', Number(v) as TestimonialsConfig['columns'])}>
          <SelectTrigger className="text-sm w-full">
            <SelectValue>{() => `${data.columns} cột`}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="2">2 cột</SelectItem>
            <SelectItem value="3">3 cột</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs font-medium text-gray-700 mb-2 block">Danh sách lời cảm ơn ({items.length})</Label>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="border border-gray-200 rounded-md p-2 space-y-2">
              <div className="flex justify-end">
                <button type="button" onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-700">
                  <Trash2 size={14} />
                </button>
              </div>
              <textarea
                value={item.quote}
                onChange={(e) => updateItem(item.id, { quote: e.target.value })}
                placeholder="Nội dung lời cảm ơn"
                rows={3}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={item.author}
                  onChange={(e) => updateItem(item.id, { author: e.target.value })}
                  placeholder="Tên người gửi"
                  className="text-sm"
                />
                <Input
                  value={item.role}
                  onChange={(e) => updateItem(item.id, { role: e.target.value })}
                  placeholder="Vai trò (vd: Phụ huynh)"
                  className="text-sm"
                />
              </div>
              <ImageUploadField label="Ảnh đại diện (tuỳ chọn)" value={item.avatar} onChange={(url) => updateItem(item.id, { avatar: url })} />
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" className="mt-2 w-full" onClick={addItem}>
          <Plus size={14} className="mr-1" />
          Thêm lời cảm ơn
        </Button>
      </div>
    </>
  )
}
