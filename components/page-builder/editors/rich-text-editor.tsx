'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { RichTextConfig } from '@/types'

export function RichTextEditor({ data, onChange }: { data: RichTextConfig; onChange: (next: RichTextConfig) => void }) {
  const set = <K extends keyof RichTextConfig>(key: K, value: RichTextConfig[K]) => onChange({ ...data, [key]: value })

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề (tuỳ chọn)</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Nội dung (HTML)</Label>
        <textarea
          value={data.content}
          onChange={(e) => set('content', e.target.value)}
          rows={14}
          className="w-full px-3 py-2 text-xs font-mono border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <p className="text-xs text-gray-500 mt-1">Nội dung dạng HTML (tiêu đề, đoạn văn, ảnh, danh sách...).</p>
      </div>
    </>
  )
}
