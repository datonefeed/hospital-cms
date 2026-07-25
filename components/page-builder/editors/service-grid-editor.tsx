'use client'

import { Plus, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ICON_OPTIONS } from '@/lib/icon-map'
import type { ServiceGridConfig } from '@/types'

type Item = ServiceGridConfig['items'][number]

export function ServiceGridEditor({ data, onChange }: { data: ServiceGridConfig; onChange: (next: ServiceGridConfig) => void }) {
  const set = <K extends keyof ServiceGridConfig>(key: K, value: ServiceGridConfig[K]) => onChange({ ...data, [key]: value })
  const items = Array.isArray(data.items) ? data.items : []

  const updateItem = (id: string, patch: Partial<Item>) => {
    set('items', items.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }
  const removeItem = (id: string) => set('items', items.filter((item) => item.id !== id))
  const addItem = () => {
    set('items', [...items, { id: `item-${Date.now()}`, icon: 'sparkles', label: 'Mục mới', link: '', color: '#0066cc' }])
  }

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Số cột</Label>
        <Select value={String(data.columns)} onValueChange={(v) => set('columns', Number(v) as ServiceGridConfig['columns'])}>
          <SelectTrigger className="text-sm w-full">
            <SelectValue>{() => `${data.columns} cột`}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="2">2 cột</SelectItem>
            <SelectItem value="3">3 cột</SelectItem>
            <SelectItem value="4">4 cột</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs font-medium text-gray-700 mb-2 block">Danh sách mục</Label>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="border border-gray-200 rounded-md p-2 space-y-2">
              <div className="flex justify-end">
                <button type="button" onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-700">
                  <Trash2 size={14} />
                </button>
              </div>
              <Input
                value={item.label}
                onChange={(e) => updateItem(item.id, { label: e.target.value })}
                placeholder="Tên mục"
                className="text-sm"
              />
              <textarea
                value={item.description ?? ''}
                onChange={(e) => updateItem(item.id, { description: e.target.value })}
                placeholder="Mô tả ngắn (tuỳ chọn)"
                rows={2}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Input
                value={item.link}
                onChange={(e) => updateItem(item.id, { link: e.target.value })}
                placeholder="Link (tuỳ chọn)"
                className="text-sm"
              />
              <div className="flex gap-2">
                <select
                  value={item.icon}
                  onChange={(e) => updateItem(item.id, { icon: e.target.value })}
                  className="flex-1 px-2 py-1.5 text-sm border border-gray-300 rounded-md"
                >
                  {ICON_OPTIONS.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
                <input
                  type="color"
                  value={item.color}
                  onChange={(e) => updateItem(item.id, { color: e.target.value })}
                  className="h-9 w-10 rounded border border-gray-300 cursor-pointer"
                />
              </div>
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" className="mt-2 w-full" onClick={addItem}>
          <Plus size={14} className="mr-1" />
          Thêm mục
        </Button>
      </div>
    </>
  )
}
