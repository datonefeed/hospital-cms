'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { ImageUploadField } from './image-upload-field'
import type { VideoConfig } from '@/types'

export function VideoEditor({ data, onChange }: { data: VideoConfig; onChange: (next: VideoConfig) => void }) {
  const set = <K extends keyof VideoConfig>(key: K, value: VideoConfig[K]) => onChange({ ...data, [key]: value })

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">URL video (YouTube hoặc link mp4)</Label>
        <Input value={data.videoUrl} onChange={(e) => set('videoUrl', e.target.value)} className="text-sm" />
      </div>
      <ImageUploadField label="Ảnh thumbnail (khi chưa phát)" value={data.thumbnail} onChange={(url) => set('thumbnail', url)} />
      <label className="flex items-center gap-2 cursor-pointer">
        <Checkbox checked={data.autoplay} onCheckedChange={(v) => set('autoplay', !!v)} />
        <span className="text-xs text-gray-700">Tự động phát (tắt tiếng)</span>
      </label>
    </>
  )
}
