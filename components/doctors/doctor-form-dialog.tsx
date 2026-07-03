'use client'

import { useEffect, useState } from 'react'
import { Camera, Loader2 } from 'lucide-react'
import type { Doctor, Specialty } from '@prisma/client'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RepeatableListInput } from './repeatable-list-input'
import { SimpleRichTextEditor } from './simple-rich-text-editor'
import { WEEKDAYS } from '@/lib/doctors-data'
import { MediaLibraryModal } from '@/components/shared/media-library-modal'
import type { DoctorFormData } from '@/actions/doctor.actions'

type DoctorWithSpecialty = Doctor & { specialty: Specialty | null }

interface DoctorFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  doctor: DoctorWithSpecialty | null
  specialties: Specialty[]
  onSave: (id: string | null, data: DoctorFormData) => Promise<{ error?: string } | void>
}

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

const EMPTY_STATE = {
  name: '',
  title: '',
  avatar: undefined as string | undefined,
  specialtyId: null as string | null,
  yearsExperience: 0,
  shortBio: '',
  fullBio: '',
  education: [] as string[],
  workExperience: [] as string[],
  hasSchedule: false,
  scheduleDays: [] as string[],
  scheduleFrom: '07:30',
  scheduleTo: '11:30',
  featured: false,
  active: true,
  priority: 1,
}

export function DoctorFormDialog({ open, onOpenChange, doctor, specialties, onSave }: DoctorFormDialogProps) {
  const [form, setForm] = useState(EMPTY_STATE)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    if (doctor) {
      const [scheduleFrom, scheduleTo] = (doctor.scheduleTime ?? '07:30 - 11:30').split(' - ')
      setForm({
        name: doctor.name,
        title: doctor.title,
        avatar: doctor.avatar ?? undefined,
        specialtyId: doctor.specialtyId,
        yearsExperience: doctor.yearsExperience,
        shortBio: doctor.shortBio ?? '',
        fullBio: doctor.fullBio ?? '',
        education: doctor.education,
        workExperience: doctor.workExperience,
        hasSchedule: doctor.scheduleDays.length > 0,
        scheduleDays: doctor.scheduleDays,
        scheduleFrom: scheduleFrom || '07:30',
        scheduleTo: scheduleTo || '11:30',
        featured: doctor.featured,
        active: doctor.active,
        priority: doctor.priority,
      })
    } else {
      setForm({ ...EMPTY_STATE, specialtyId: specialties[0]?.id ?? null })
    }
  }, [open, doctor, specialties])

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const toggleScheduleDay = (day: string) => {
    setForm((prev) => ({
      ...prev,
      scheduleDays: prev.scheduleDays.includes(day)
        ? prev.scheduleDays.filter((d) => d !== day)
        : [...prev.scheduleDays, day],
    }))
  }

  const canSubmit = form.name.trim().length > 0 && form.title.trim().length > 0 && !saving

  const handleSubmit = async () => {
    if (!canSubmit) return
    setSaving(true)
    setError(null)
    const result = await onSave(doctor?.id ?? null, {
      name: form.name.trim(),
      title: form.title.trim(),
      avatar: form.avatar,
      specialtyId: form.specialtyId,
      yearsExperience: form.yearsExperience,
      shortBio: form.shortBio,
      fullBio: form.fullBio,
      education: form.education.filter((e) => e.trim().length > 0),
      workExperience: form.workExperience.filter((e) => e.trim().length > 0),
      scheduleDays: form.hasSchedule ? form.scheduleDays : [],
      scheduleTime: form.hasSchedule ? `${form.scheduleFrom} - ${form.scheduleTo}` : undefined,
      featured: form.featured,
      active: form.active,
      priority: form.priority,
    })
    setSaving(false)
    if (result?.error) {
      setError(result.error)
    } else {
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] w-full overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{doctor ? 'Sửa thông tin bác sĩ' : 'Thêm bác sĩ'}</DialogTitle>
          <DialogDescription>
            {doctor ? 'Cập nhật hồ sơ bác sĩ.' : 'Tạo hồ sơ bác sĩ mới cho đội ngũ y tế.'}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="basic">
          <TabsList className="w-full">
            <TabsTrigger value="basic">Thông tin cơ bản</TabsTrigger>
            <TabsTrigger value="description">Mô tả</TabsTrigger>
            <TabsTrigger value="schedule">Lịch khám</TabsTrigger>
            <TabsTrigger value="display">Hiển thị</TabsTrigger>
          </TabsList>

          {/* Section: Thông tin cơ bản */}
          <TabsContent value="basic" className="space-y-4 py-2">
            <div className="flex items-center gap-4">
              <Avatar size="lg" className="size-16">
                <AvatarImage src={form.avatar} alt={form.name} />
                <AvatarFallback className="text-lg">{form.name ? initials(form.name) : '?'}</AvatarFallback>
              </Avatar>
              <div>
                <button
                  type="button"
                  onClick={() => setAvatarPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-input px-3 py-1.5 text-sm font-medium hover:bg-muted"
                >
                  <Camera size={16} />
                  Chọn ảnh đại diện
                </button>
                <MediaLibraryModal
                  open={avatarPickerOpen}
                  onOpenChange={setAvatarPickerOpen}
                  onSelect={(url) => update('avatar', url)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="doctor-name">Họ tên</Label>
                <Input
                  id="doctor-name"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="doctor-title">Học vị / Chức danh</Label>
                <Input
                  id="doctor-title"
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  placeholder="PGS.TS.BS"
                  className="mt-1.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="doctor-specialty">Chuyên khoa</Label>
                <Select value={form.specialtyId ?? ''} onValueChange={(value) => update('specialtyId', value || null)}>
                  <SelectTrigger id="doctor-specialty" className="mt-1.5 w-full">
                    <SelectValue>
                      {() => specialties.find((s) => s.id === form.specialtyId)?.name ?? '-- Chọn chuyên khoa --'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {specialties.map((specialty) => (
                      <SelectItem key={specialty.id} value={specialty.id}>
                        {specialty.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="doctor-experience">Số năm kinh nghiệm</Label>
                <Input
                  id="doctor-experience"
                  type="number"
                  min={0}
                  value={form.yearsExperience}
                  onChange={(e) => update('yearsExperience', Number(e.target.value))}
                  className="mt-1.5"
                />
              </div>
            </div>
          </TabsContent>

          {/* Section: Mô tả */}
          <TabsContent value="description" className="space-y-4 py-2">
            <div>
              <Label htmlFor="doctor-short-bio">Tiểu sử ngắn (hiện ở danh sách)</Label>
              <Textarea
                id="doctor-short-bio"
                value={form.shortBio}
                onChange={(e) => update('shortBio', e.target.value)}
                placeholder="Mô tả ngắn gọn về bác sĩ..."
                className="mt-1.5"
                rows={2}
              />
            </div>

            <div>
              <Label className="mb-1.5 block">Mô tả chi tiết</Label>
              <SimpleRichTextEditor content={form.fullBio} onChange={(html) => update('fullBio', html)} />
            </div>

            <div>
              <Label className="mb-1.5 block">Quá trình đào tạo</Label>
              <RepeatableListInput
                items={form.education}
                onChange={(items) => update('education', items)}
                placeholder="VD: Tiến sĩ Y khoa - Đại học Y Hà Nội"
                addLabel="Thêm quá trình đào tạo"
              />
            </div>

            <div>
              <Label className="mb-1.5 block">Kinh nghiệm công tác</Label>
              <RepeatableListInput
                items={form.workExperience}
                onChange={(items) => update('workExperience', items)}
                placeholder="VD: Trưởng khoa Nhi - Bệnh viện ABC (2015-nay)"
                addLabel="Thêm kinh nghiệm công tác"
              />
            </div>
          </TabsContent>

          {/* Section: Lịch khám */}
          <TabsContent value="schedule" className="space-y-4 py-2">
            <label className="flex items-center gap-2.5">
              <Checkbox checked={form.hasSchedule} onCheckedChange={(checked) => update('hasSchedule', !!checked)} />
              <span className="text-sm text-foreground">Bác sĩ có lịch khám cố định</span>
            </label>

            {form.hasSchedule && (
              <>
                <div>
                  <Label className="mb-2 block">Ngày khám trong tuần</Label>
                  <div className="flex flex-wrap gap-3">
                    {WEEKDAYS.map((day) => (
                      <label key={day.key} className="flex items-center gap-1.5">
                        <Checkbox
                          checked={form.scheduleDays.includes(day.key)}
                          onCheckedChange={() => toggleScheduleDay(day.key)}
                        />
                        <span className="text-sm">{day.key}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="schedule-from">Giờ bắt đầu</Label>
                    <Input
                      id="schedule-from"
                      type="time"
                      value={form.scheduleFrom}
                      onChange={(e) => update('scheduleFrom', e.target.value)}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="schedule-to">Giờ kết thúc</Label>
                    <Input
                      id="schedule-to"
                      type="time"
                      value={form.scheduleTo}
                      onChange={(e) => update('scheduleTo', e.target.value)}
                      className="mt-1.5"
                    />
                  </div>
                </div>
              </>
            )}
          </TabsContent>

          {/* Section: Hiển thị */}
          <TabsContent value="display" className="space-y-4 py-2">
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-sm font-medium text-foreground">Hiển thị trên trang chủ</p>
                <p className="text-xs text-muted-foreground">Bác sĩ nổi bật sẽ xuất hiện ở trang chủ website.</p>
              </div>
              <Switch checked={form.featured} onCheckedChange={(checked) => update('featured', checked)} />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-sm font-medium text-foreground">Đang làm việc</p>
                <p className="text-xs text-muted-foreground">Tắt nếu bác sĩ đã ngừng hợp tác với bệnh viện.</p>
              </div>
              <Switch checked={form.active} onCheckedChange={(checked) => update('active', checked)} />
            </label>

            <div>
              <Label htmlFor="doctor-priority">Thứ tự ưu tiên hiển thị</Label>
              <Input
                id="doctor-priority"
                type="number"
                min={1}
                value={form.priority}
                onChange={(e) => update('priority', Number(e.target.value))}
                className="mt-1.5 max-w-32"
              />
            </div>
          </TabsContent>
        </Tabs>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            {saving ? <Loader2 size={16} className="mr-1.5 animate-spin" /> : null}
            Lưu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
