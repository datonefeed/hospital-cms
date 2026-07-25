'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { logActivity } from '@/lib/activity-log'

export interface AppointmentInput {
  name: string
  phone: string
  childName?: string
  service?: string
}
export interface FeedbackInput {
  name: string
  phone: string
  unit?: string
  message?: string
}

function validPhone(p: string) {
  return /^[0-9+\s().-]{8,20}$/.test(p.trim())
}

// ─── Công khai: người dùng gửi form (return {error} vì Server Action redact throw ở prod) ───
export async function createAppointment(data: AppointmentInput) {
  const name = data.name?.trim()
  const phone = data.phone?.trim()
  if (!name) return { error: 'Vui lòng nhập họ tên' }
  if (!phone || !validPhone(phone)) return { error: 'Vui lòng nhập số điện thoại hợp lệ' }

  await prisma.submission.create({
    data: {
      type: 'APPOINTMENT',
      name,
      phone,
      childName: data.childName?.trim() || null,
      service: data.service?.trim() || null,
    },
  })
  revalidatePath('/admin/submissions')
  return { ok: true }
}

export async function createFeedback(data: FeedbackInput) {
  const name = data.name?.trim()
  const phone = data.phone?.trim()
  if (!name) return { error: 'Vui lòng nhập họ tên' }
  if (!phone || !validPhone(phone)) return { error: 'Vui lòng nhập số điện thoại hợp lệ' }
  if (!data.message?.trim()) return { error: 'Vui lòng nhập nội dung góp ý' }

  await prisma.submission.create({
    data: {
      type: 'FEEDBACK',
      name,
      phone,
      unit: data.unit?.trim() || null,
      message: data.message.trim(),
    },
  })
  revalidatePath('/admin/submissions')
  return { ok: true }
}

// ─── Admin: quản lý hộp thư ──────────────────────────────
async function requireAuth() {
  const session = await auth()
  if (!session?.user) throw new Error('Unauthorized')
}

export async function getSubmissions() {
  await requireAuth()
  return prisma.submission.findMany({ orderBy: { createdAt: 'desc' } })
}

export async function countNewSubmissions() {
  await requireAuth()
  return prisma.submission.count({ where: { status: 'NEW' } })
}

export async function setSubmissionStatus(id: string, handled: boolean) {
  await requireAuth()
  await prisma.submission.update({ where: { id }, data: { status: handled ? 'HANDLED' : 'NEW' } })
  revalidatePath('/admin/submissions')
}

export async function deleteSubmission(id: string) {
  await requireAuth()
  const s = await prisma.submission.delete({ where: { id } })
  await logActivity(`Đã xóa liên hệ "${s.name}"`)
  revalidatePath('/admin/submissions')
}
