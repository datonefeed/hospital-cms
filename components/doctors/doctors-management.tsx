'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Edit2, Plus, Search, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react'
import type { Doctor, Specialty } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DoctorFormDialog } from '@/components/doctors/doctor-form-dialog'
import { ConfirmDeleteDialog } from '@/components/shared/confirm-delete-dialog'
import { doctorStatusLabel, specialtyBadgeClass } from '@/lib/doctors-data'
import { createDoctor, deleteDoctor, toggleDoctorFeatured, updateDoctor, type DoctorFormData } from '@/actions/doctor.actions'

type DoctorWithSpecialty = Doctor & { specialty: Specialty | null }

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

interface DoctorsManagementProps {
  doctors: DoctorWithSpecialty[]
  specialties: Specialty[]
}

export function DoctorsManagement({ doctors, specialties }: DoctorsManagementProps) {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [specialtyFilter, setSpecialtyFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const [formOpen, setFormOpen] = useState(false)
  const [editingDoctor, setEditingDoctor] = useState<DoctorWithSpecialty | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DoctorWithSpecialty | null>(null)

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const matchesSearch = doctor.name.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesSpecialty = specialtyFilter === 'all' || doctor.specialtyId === specialtyFilter
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && doctor.active) ||
        (statusFilter === 'inactive' && !doctor.active)
      return matchesSearch && matchesSpecialty && matchesStatus
    })
  }, [doctors, searchTerm, specialtyFilter, statusFilter])

  const openCreateDialog = () => {
    setEditingDoctor(null)
    setFormOpen(true)
  }

  const openEditDialog = (doctor: DoctorWithSpecialty) => {
    setEditingDoctor(doctor)
    setFormOpen(true)
  }

  const handleSaveDoctor = async (id: string | null, data: DoctorFormData) => {
    try {
      if (id) {
        await updateDoctor(id, data)
        toast.success('Đã cập nhật hồ sơ bác sĩ')
      } else {
        const result = await createDoctor(data)
        if (result && 'error' in result) return result
        toast.success('Đã thêm bác sĩ mới')
      }
      router.refresh()
    } catch {
      return { error: 'Có lỗi xảy ra, vui lòng thử lại.' }
    }
  }

  const toggleFeatured = async (id: string) => {
    try {
      await toggleDoctorFeatured(id)
      router.refresh()
    } catch {
      toast.error('Không thể cập nhật hiển thị trang chủ. Vui lòng thử lại.')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteDoctor(deleteTarget.id)
      toast.success(`Đã xóa bác sĩ "${deleteTarget.name}"`)
      setDeleteTarget(null)
      router.refresh()
    } catch {
      toast.error('Không thể xóa bác sĩ. Vui lòng thử lại.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Quản lý Đội ngũ Bác sĩ</h1>
        <Button onClick={openCreateDialog}>
          <Plus size={18} className="mr-1.5" />
          Thêm bác sĩ
        </Button>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="relative min-w-64 flex-1">
          <Search className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" size={18} />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm theo tên..."
            className="pl-10"
          />
        </div>

        <Select value={specialtyFilter} onValueChange={(value) => setSpecialtyFilter(value ?? 'all')}>
          <SelectTrigger className="w-56">
            <SelectValue>
              {() => (specialtyFilter === 'all' ? 'Tất cả chuyên khoa' : specialties.find((s) => s.id === specialtyFilter)?.name)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả chuyên khoa</SelectItem>
            {specialties.map((specialty) => (
              <SelectItem key={specialty.id} value={specialty.id}>
                {specialty.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value ?? 'all')}>
          <SelectTrigger className="w-56">
            <SelectValue>
              {(value: string) =>
                value === 'active' ? 'Đang làm việc' : value === 'inactive' ? 'Ngừng hợp tác' : 'Tất cả trạng thái'
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả trạng thái</SelectItem>
            <SelectItem value="active">Đang làm việc</SelectItem>
            <SelectItem value="inactive">Ngừng hợp tác</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">Ảnh</TableHead>
              <TableHead>Họ tên</TableHead>
              <TableHead>Chuyên khoa</TableHead>
              <TableHead>Kinh nghiệm</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Hiển thị trang chủ</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDoctors.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                  Không tìm thấy bác sĩ phù hợp.
                </TableCell>
              </TableRow>
            ) : (
              filteredDoctors.map((doctor) => (
                <TableRow key={doctor.id}>
                  <TableCell>
                    <Avatar>
                      <AvatarImage src={doctor.avatar ?? undefined} alt={doctor.name} />
                      <AvatarFallback>{initials(doctor.name)}</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-foreground">{doctor.name}</p>
                    <p className="text-sm text-muted-foreground">{doctor.title}</p>
                  </TableCell>
                  <TableCell>
                    {doctor.specialty ? (
                      <Badge className={specialtyBadgeClass(doctor.specialtyId)}>{doctor.specialty.name}</Badge>
                    ) : (
                      <span className="text-sm text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-foreground">{doctor.yearsExperience} năm</TableCell>
                  <TableCell>
                    <Badge className={doctor.active ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}>
                      {doctorStatusLabel(doctor.active)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0"
                      onClick={() => toggleFeatured(doctor.id)}
                      title={doctor.featured ? 'Ẩn khỏi trang chủ' : 'Hiển thị trên trang chủ'}
                    >
                      {doctor.featured ? (
                        <ToggleRight size={20} className="text-green-600" />
                      ) : (
                        <ToggleLeft size={20} className="text-gray-400" />
                      )}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 w-8 p-0"
                        title="Sửa"
                        onClick={() => openEditDialog(doctor)}
                      >
                        <Edit2 size={16} />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="h-8 w-8 p-0"
                        title="Xóa"
                        onClick={() => setDeleteTarget(doctor)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <DoctorFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        doctor={editingDoctor}
        specialties={specialties}
        onSave={handleSaveDoctor}
      />
      <ConfirmDeleteDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        message={`Bạn có chắc muốn xóa bác sĩ "${deleteTarget?.name}"?`}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
