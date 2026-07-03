'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import type { AnnouncementConfig } from '@/types'

export function AnnouncementEditor({ data, onChange }: { data: AnnouncementConfig; onChange: (next: AnnouncementConfig) => void }) {
  const set = <K extends keyof AnnouncementConfig>(key: K, value: AnnouncementConfig[K]) => onChange({ ...data, [key]: value })

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Nội dung thông báo</Label>
        <Input value={data.text} onChange={(e) => set('text', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Link (tuỳ chọn)</Label>
        <Input value={data.link} onChange={(e) => set('link', e.target.value)} className="text-sm" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label className="text-xs font-medium text-gray-700 mb-1 block">Màu nền</Label>
          <div className="flex gap-2">
            <input
              type="color"
              value={data.backgroundColor}
              onChange={(e) => set('backgroundColor', e.target.value)}
              className="h-9 w-10 rounded border border-gray-300 cursor-pointer"
            />
          </div>
        </div>
        <div>
          <Label className="text-xs font-medium text-gray-700 mb-1 block">Màu chữ</Label>
          <div className="flex gap-2">
            <input
              type="color"
              value={data.textColor}
              onChange={(e) => set('textColor', e.target.value)}
              className="h-9 w-10 rounded border border-gray-300 cursor-pointer"
            />
          </div>
        </div>
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <Checkbox checked={data.visible} onCheckedChange={(v) => set('visible', !!v)} />
        <span className="text-xs text-gray-700">Hiển thị thông báo</span>
      </label>
    </>
  )
}
