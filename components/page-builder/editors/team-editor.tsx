'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getDoctors } from '@/actions/doctor.actions'
import type { TeamConfig } from '@/types'

export function TeamEditor({ data, onChange }: { data: TeamConfig; onChange: (next: TeamConfig) => void }) {
  const set = <K extends keyof TeamConfig>(key: K, value: TeamConfig[K]) => onChange({ ...data, [key]: value })
  const [doctors, setDoctors] = useState<{ id: string; name: string; title: string }[] | null>(null)

  useEffect(() => {
    getDoctors({ active: true })
      .then((list) => setDoctors(list.map((d) => ({ id: d.id, name: d.name, title: d.title }))))
      .catch(() => toast.error('Không thể tải danh sách bác sĩ.'))
  }, [])

  const doctorIds = Array.isArray(data.doctorIds) ? data.doctorIds : []
  const toggleDoctor = (id: string) => {
    set('doctorIds', doctorIds.includes(id) ? doctorIds.filter((x) => x !== id) : [...doctorIds, id])
  }

  return (
    <>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Tiêu đề</Label>
        <Input value={data.title} onChange={(e) => set('title', e.target.value)} className="text-sm" />
      </div>
      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Số cột</Label>
        <Select value={String(data.columns)} onValueChange={(v) => set('columns', Number(v) as TeamConfig['columns'])}>
          <SelectTrigger className="text-sm w-full">
            <SelectValue>{() => `${data.columns} cột`}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3">3 cột</SelectItem>
            <SelectItem value="4">4 cột</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs font-medium text-gray-700 mb-1 block">Chọn bác sĩ hiển thị</Label>
        {doctors === null ? (
          <p className="text-xs text-gray-400">Đang tải danh sách bác sĩ...</p>
        ) : doctors.length === 0 ? (
          <p className="text-xs text-gray-400">Chưa có bác sĩ nào đang làm việc trong hệ thống.</p>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto rounded-md border border-gray-200 p-2">
            {doctors.map((doctor) => (
              <label key={doctor.id} className="flex items-center gap-2 cursor-pointer">
                <Checkbox checked={doctorIds.includes(doctor.id)} onCheckedChange={() => toggleDoctor(doctor.id)} />
                <span className="text-xs text-gray-700">
                  {doctor.name} <span className="text-gray-400">({doctor.title})</span>
                </span>
              </label>
            ))}
          </div>
        )}
        <Button
          type="button"
          variant="link"
          size="sm"
          className="mt-1 h-auto px-0 text-xs"
          onClick={() => window.open('/admin/doctors', '_blank')}
        >
          Quản lý danh sách bác sĩ
        </Button>
      </div>
    </>
  )
}
