'use client'

import { Plus, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import type { FAQConfig } from '@/types'

type Item = FAQConfig['items'][number]

export function FAQEditor({ data, onChange }: { data: FAQConfig; onChange: (next: FAQConfig) => void }) {
  const set = <K extends keyof FAQConfig>(key: K, value: FAQConfig[K]) => onChange({ ...data, [key]: value })
  const items = Array.isArray(data.items) ? data.items : []

  const updateItem = (id: string, patch: Partial<Item>) => {
    set('items', items.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }
  const removeItem = (id: string) => set('items', items.filter((item) => item.id !== id))
  const addItem = () => set('items', [...items, { id: `item-${Date.now()}`, question: '', answer: '' }])

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>

      <div>
        <Label className="text-xs font-medium text-gray-700 mb-2 block">Danh sách câu hỏi</Label>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="border border-gray-200 rounded-md p-2 space-y-2">
              <div className="flex justify-end">
                <button type="button" onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-700">
                  <Trash2 size={14} />
                </button>
              </div>
              <Input
                value={item.question}
                onChange={(e) => updateItem(item.id, { question: e.target.value })}
                placeholder="Câu hỏi"
                className="text-sm"
              />
              <textarea
                value={item.answer}
                onChange={(e) => updateItem(item.id, { answer: e.target.value })}
                placeholder="Trả lời"
                rows={2}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" className="mt-2 w-full" onClick={addItem}>
          <Plus size={14} className="mr-1" />
          Thêm câu hỏi
        </Button>
      </div>
    </>
  )
}
