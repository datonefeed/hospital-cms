'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getCategories } from '@/actions/post.actions'
import type { Category } from '@prisma/client'
import type { NewsTabsConfig } from '@/types'

type Tab = NewsTabsConfig['tabs'][number]

export function NewsTabsEditor({ data, onChange }: { data: NewsTabsConfig; onChange: (next: NewsTabsConfig) => void }) {
  const set = <K extends keyof NewsTabsConfig>(key: K, value: NewsTabsConfig[K]) => onChange({ ...data, [key]: value })
  const tabs = Array.isArray(data.tabs) ? data.tabs : []
  const [categories, setCategories] = useState<Category[] | null>(null)

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => toast.error('Không thể tải danh sách chuyên mục.'))
  }, [])

  const updateTab = (id: string, patch: Partial<Tab>) => set('tabs', tabs.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  const removeTab = (id: string) => set('tabs', tabs.filter((t) => t.id !== id))
  const addTab = () => set('tabs', [...tabs, { id: `tab-${Date.now()}`, label: 'Chuyên mục mới', categoryId: null }])

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Số bài mỗi tab</Label>
        <Input
          type="number"
          min={1}
          max={12}
          value={data.countPerTab}
          onChange={(e) => set('countPerTab', Number(e.target.value))}
          className="text-sm"
        />
      </div>

      <div>
        <Label className="text-xs font-medium text-gray-700 mb-2 block">Danh sách tab ({tabs.length})</Label>
        <div className="space-y-3">
          {tabs.map((tab) => (
            <div key={tab.id} className="border border-gray-200 rounded-md p-2 space-y-2">
              <div className="flex justify-end">
                <button type="button" onClick={() => removeTab(tab.id)} className="text-red-500 hover:text-red-700">
                  <Trash2 size={14} />
                </button>
              </div>
              <Input
                value={tab.label}
                onChange={(e) => updateTab(tab.id, { label: e.target.value })}
                placeholder="Tên tab"
                className="text-sm"
              />
              <Select
                value={tab.categoryId ?? 'all'}
                onValueChange={(v) => updateTab(tab.id, { categoryId: v === 'all' ? null : v })}
              >
                <SelectTrigger className="text-sm w-full">
                  <SelectValue>
                    {() => (tab.categoryId ? categories?.find((c) => c.id === tab.categoryId)?.name : 'Tất cả chuyên mục')}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả chuyên mục</SelectItem>
                  {categories?.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" className="mt-2 w-full" onClick={addTab}>
          <Plus size={14} className="mr-1" />
          Thêm tab
        </Button>
      </div>
    </>
  )
}
