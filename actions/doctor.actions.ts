'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { logActivity } from '@/lib/activity-log'

export interface DoctorFormData {
  name: string
  title: string
  avatar?: string
  specialtyId?: string | null
  yearsExperience?: number
  shortBio?: string
  fullBio?: string
  education?: string[]
  workExperience?: string[]
  scheduleDays?: string[]
  scheduleTime?: string
  featured?: boolean
  active?: boolean
  priority?: number
}

export async function getDoctors(filters?: { specialtyId?: string; active?: boolean }) {
  return prisma.doctor.findMany({
    where: {
      ...(filters?.specialtyId ? { specialtyId: filters.specialtyId } : {}),
      ...(filters?.active !== undefined ? { active: filters.active } : {}),
    },
    include: { specialty: true },
    orderBy: [{ priority: 'asc' }, { name: 'asc' }],
  })
}

export async function getDoctorById(id: string) {
  return prisma.doctor.findUnique({ where: { id }, include: { specialty: true } })
}

/**
 * Trả về { error } thay vì throw: Next.js production build redact hết message của Error
 * ném ra từ Server Action, nên lỗi validate cần hiển thị thật cho người dùng phải đi qua
 * kênh return (xem memory project_server_action_error_redaction).
 */
export async function createDoctor(data: DoctorFormData) {
  const name = data.name.trim()
  const title = data.title.trim()
  if (!name) return { error: 'Họ tên bác sĩ không được để trống' }
  if (!title) return { error: 'Học vị / chức danh không được để trống' }

  const doctor = await prisma.doctor.create({
    data: {
      name,
      title,
      avatar: data.avatar,
      specialtyId: data.specialtyId || null,
      yearsExperience: data.yearsExperience ?? 0,
      shortBio: data.shortBio,
      fullBio: data.fullBio,
      education: data.education ?? [],
      workExperience: data.workExperience ?? [],
      scheduleDays: data.scheduleDays ?? [],
      scheduleTime: data.scheduleTime,
      featured: data.featured ?? false,
      active: data.active ?? true,
      priority: data.priority ?? 0,
    },
    include: { specialty: true },
  })

  await logActivity(`Đã thêm bác sĩ "${doctor.name}"`)
  revalidatePath('/admin/doctors')
  revalidatePath('/')
  return doctor
}

export async function updateDoctor(id: string, data: Partial<DoctorFormData>) {
  const doctor = await prisma.doctor.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.title !== undefined ? { title: data.title.trim() } : {}),
      ...(data.avatar !== undefined ? { avatar: data.avatar } : {}),
      ...(data.specialtyId !== undefined ? { specialtyId: data.specialtyId || null } : {}),
      ...(data.yearsExperience !== undefined ? { yearsExperience: data.yearsExperience } : {}),
      ...(data.shortBio !== undefined ? { shortBio: data.shortBio } : {}),
      ...(data.fullBio !== undefined ? { fullBio: data.fullBio } : {}),
      ...(data.education !== undefined ? { education: data.education } : {}),
      ...(data.workExperience !== undefined ? { workExperience: data.workExperience } : {}),
      ...(data.scheduleDays !== undefined ? { scheduleDays: data.scheduleDays } : {}),
      ...(data.scheduleTime !== undefined ? { scheduleTime: data.scheduleTime } : {}),
      ...(data.featured !== undefined ? { featured: data.featured } : {}),
      ...(data.active !== undefined ? { active: data.active } : {}),
      ...(data.priority !== undefined ? { priority: data.priority } : {}),
    },
    include: { specialty: true },
  })
  revalidatePath('/admin/doctors')
  revalidatePath('/')
  return doctor
}

/**
 * Bác sĩ có thể đang được tham chiếu trong config JSON của section "team" (TeamConfig.doctorIds)
 * trên landing page. Không cần dọn thủ công: SectionRenderer luôn query lại doctor còn tồn tại
 * (where id in doctorIds), id đã xóa tự động biến mất khỏi kết quả, không gây lỗi.
 */
export async function deleteDoctor(id: string) {
  const doctor = await prisma.doctor.delete({ where: { id } })
  await logActivity(`Đã xóa bác sĩ "${doctor.name}"`)
  revalidatePath('/admin/doctors')
  revalidatePath('/')
}

export async function toggleDoctorFeatured(id: string) {
  const doctor = await prisma.doctor.findUniqueOrThrow({ where: { id } })
  const updated = await prisma.doctor.update({ where: { id }, data: { featured: !doctor.featured } })
  revalidatePath('/admin/doctors')
  revalidatePath('/')
  return updated
}

export async function getSpecialties() {
  return prisma.specialty.findMany({ orderBy: { name: 'asc' } })
}
