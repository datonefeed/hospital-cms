'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getCategories } from '@/actions/post.actions'
import type { Category } from '@prisma/client'
import type { NewsConfig } from '@/types'

export function NewsEditor({ data, onChange }: { data: NewsConfig; onChange: (next: NewsConfig) => void }) {
  const set = <K extends keyof NewsConfig>(key: K, value: NewsConfig[K]) => onChange({ ...data, [key]: value })
  const [categories, setCategories] = useState<Category[] | null>(null)

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => toast.error('Không thể tải danh sách chuyên mục.'))
  }, [])

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Số lượng bài viết</Label>
        <Input
          type="number"
          min={1}
          max={12}
          value={data.count}
          onChange={(e) => set('count', Number(e.target.value))}
          className="text-sm"
        />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Chuyên mục</Label>
        <Select value={data.categoryId ?? 'all'} onValueChange={(v) => set('categoryId', v === 'all' ? null : v)}>
          <SelectTrigger className="text-sm w-full">
            <SelectValue>
              {() => (data.categoryId ? categories?.find((c) => c.id === data.categoryId)?.name : 'Tất cả chuyên mục')}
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
      <label className="flex items-center gap-2 cursor-pointer">
        <Checkbox checked={data.showViewAll} onCheckedChange={(v) => set('showViewAll', !!v)} />
        <span className="text-xs text-gray-700">Hiện nút "Xem tất cả"</span>
      </label>
    </>
  )
}
