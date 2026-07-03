'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import type { ContactConfig } from '@/types'

export function ContactEditor({ data, onChange }: { data: ContactConfig; onChange: (next: ContactConfig) => void }) {
  const set = <K extends keyof ContactConfig>(key: K, value: ContactConfig[K]) => onChange({ ...data, [key]: value })

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Địa chỉ</Label>
        <textarea
          value={data.address}
          onChange={(e) => set('address', e.target.value)}
          rows={2}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Số điện thoại</Label>
        <Input value={data.phone} onChange={(e) => set('phone', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Email</Label>
        <Input value={data.email} onChange={(e) => set('email', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Giờ làm việc</Label>
        <Input value={data.workingHours} onChange={(e) => set('workingHours', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Google Maps embed URL</Label>
        <Input value={data.googleMapsEmbed} onChange={(e) => set('googleMapsEmbed', e.target.value)} className="text-sm" />
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <Checkbox checked={data.showForm} onCheckedChange={(v) => set('showForm', !!v)} />
        <span className="text-xs text-gray-700">Hiện form liên hệ</span>
      </label>
    </>
  )
}
