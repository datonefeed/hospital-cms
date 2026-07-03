'use server'

import { revalidatePath } from 'next/cache'
import bcrypt from 'bcryptjs'
import type { User } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { logActivity } from '@/lib/activity-log'
import type { PermissionsMap, Role } from '@/types'

export interface UserFormData {
  name: string
  email: string
  phone?: string
  avatar?: string
  role: Role
  permissions?: PermissionsMap
}

type SafeUser = Omit<User, 'password'>

const userOmitPassword = { password: true } as const

export async function getUsers() {
  return prisma.user.findMany({ omit: userOmitPassword, orderBy: { createdAt: 'asc' } })
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({ where: { id }, omit: userOmitPassword })
}

/**
 * Trả về { error } thay vì throw: Next.js production build redact hết message của Error
 * ném ra từ Server Action (chỉ còn "...redacted..." + digest), nên các lỗi validate cần
 * hiển thị thật cho người dùng phải đi qua kênh return, không phải throw/catch.
 */
export async function createUser(data: UserFormData & { password: string }): Promise<{ error: string } | SafeUser> {
  const name = data.name.trim()
  const email = data.email.trim().toLowerCase()
  if (!name) return { error: 'Họ tên không được để trống' }
  if (!email) return { error: 'Email không được để trống' }
  if (data.password.length < 6) return { error: 'Mật khẩu phải có ít nhất 6 ký tự' }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return { error: 'Email này đã được sử dụng' }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone: data.phone,
      avatar: data.avatar,
      role: data.role,
      password: await bcrypt.hash(data.password, 10),
      permissions: data.permissions ?? {},
    },
    omit: userOmitPassword,
  })

  await logActivity(`Đã thêm người dùng "${user.name}"`)
  revalidatePath('/admin/account')
  return user
}

export async function updateUser(id: string, data: Partial<UserFormData>) {
  const user = await prisma.user.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.email !== undefined ? { email: data.email.trim().toLowerCase() } : {}),
      ...(data.phone !== undefined ? { phone: data.phone } : {}),
      ...(data.avatar !== undefined ? { avatar: data.avatar } : {}),
      ...(data.role !== undefined ? { role: data.role } : {}),
      ...(data.permissions !== undefined ? { permissions: data.permissions } : {}),
    },
    omit: userOmitPassword,
  })
  revalidatePath('/admin/account')
  return user
}

export async function updateUserPermissions(id: string, permissions: PermissionsMap) {
  const user = await prisma.user.update({ where: { id }, data: { permissions }, omit: userOmitPassword })
  revalidatePath('/admin/account')
  return user
}

export async function toggleUserStatus(id: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id } })
  const updated = await prisma.user.update({
    where: { id },
    data: { status: user.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE' },
    omit: userOmitPassword,
  })
  revalidatePath('/admin/account')
  return updated
}

export async function deleteUser(id: string) {
  const user = await prisma.user.delete({ where: { id } })
  await logActivity(`Đã xóa người dùng "${user.name}"`)
  revalidatePath('/admin/account')
}

export async function changePassword(
  id: string,
  currentPassword: string,
  newPassword: string,
): Promise<{ error: string } | { error?: undefined }> {
  if (newPassword.length < 6) return { error: 'Mật khẩu mới phải có ít nhất 6 ký tự' }

  const user = await prisma.user.findUniqueOrThrow({ where: { id } })
  const valid = await bcrypt.compare(currentPassword, user.password)
  if (!valid) return { error: 'Mật khẩu hiện tại không đúng' }

  await prisma.user.update({ where: { id }, data: { password: await bcrypt.hash(newPassword, 10) } })
  await logActivity('Đã đổi mật khẩu')
  return {}
}

export async function getActivityLogs(userId: string) {
  return prisma.activityLog.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })
}

export async function updateProfile(id: string, data: { name: string; phone?: string; avatar?: string }) {
  const user = await prisma.user.update({
    where: { id },
    data: { name: data.name.trim(), phone: data.phone, avatar: data.avatar },
    omit: userOmitPassword,
  })
  revalidatePath('/account/profile')
  return user
}
