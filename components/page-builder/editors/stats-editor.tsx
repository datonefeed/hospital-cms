'use client'

import { Plus, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { ICON_OPTIONS } from '@/lib/icon-map'
import type { StatsConfig } from '@/types'

type Item = StatsConfig['items'][number]

export function StatsEditor({ data, onChange }: { data: StatsConfig; onChange: (next: StatsConfig) => void }) {
  const set = <K extends keyof StatsConfig>(key: K, value: StatsConfig[K]) => onChange({ ...data, [key]: value })
  const items = Array.isArray(data.items) ? data.items : []

  const updateItem = (id: string, patch: Partial<Item>) => {
    set('items', items.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }
  const removeItem = (id: string) => set('items', items.filter((item) => item.id !== id))
  const addItem = () =>
    set('items', [...items, { id: `item-${Date.now()}`, number: '0', label: 'Số liệu', icon: 'sparkles', color: '#0066cc' }])

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>

      <div>
        <Label className="text-xs font-medium text-gray-700 mb-2 block">Danh sách số liệu</Label>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="border border-gray-200 rounded-md p-2 space-y-2">
              <div className="flex justify-end">
                <button type="button" onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-700">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={item.number}
                  onChange={(e) => updateItem(item.id, { number: e.target.value })}
                  placeholder="Số (vd: 20+)"
                  className="text-sm"
                />
                <Input
                  value={item.label}
                  onChange={(e) => updateItem(item.id, { label: e.target.value })}
                  placeholder="Nhãn"
                  className="text-sm"
                />
              </div>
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
          Thêm số liệu
        </Button>
      </div>
    </>
  )
}
